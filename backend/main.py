from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import traceback
import json

app = FastAPI(title="LingoDB Web Interface API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Lazy-import lingodb so the server starts even without the native library
try:
    import lingodb
    import pyarrow as pa
    _lingodb_available = True
except ImportError:
    _lingodb_available = False

# Global connection (in-memory by default; swap for connect_to_db for persistence)
_connection = None


def get_connection():
    global _connection
    if not _lingodb_available:
        raise HTTPException(status_code=503, detail="lingodb native library not installed")
    if _connection is None:
        _connection = lingodb.create_in_memory()
    return _connection


# ── Request / Response models ─────────────────────────────────────────────────

class QueryRequest(BaseModel):
    sql: str


class TableUpload(BaseModel):
    name: str
    # JSON records: list of dicts
    records: list[dict]


class ConnectRequest(BaseModel):
    directory: str


# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok", "lingodb_available": _lingodb_available}


@app.post("/query")
def run_query(req: QueryRequest):
    """Execute a SQL query and return results as JSON."""
    con = get_connection()
    try:
        result = con.sql(req.sql)
        df = result.to_pandas()
        columns = list(df.columns)
        rows = df.values.tolist()
        # Convert any non-serialisable types (e.g. numpy int64) to Python native
        rows = [
            [v.item() if hasattr(v, "item") else v for v in row]
            for row in rows
        ]
        return {
            "columns": columns,
            "rows": rows,
            "row_count": len(rows),
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/query/explain")
def explain_query(req: QueryRequest):
    """Return the query plan / MLIR representation (best-effort)."""
    con = get_connection()
    try:
        # LingoDB doesn't expose EXPLAIN directly yet; run the query and
        # return timing info as a proxy.
        result = con.sql(req.sql)
        df = result.to_pandas()
        return {"info": f"Query returned {len(df)} row(s). (Full EXPLAIN not yet exposed by the Python API.)"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/table/upload")
def upload_table(req: TableUpload):
    """Upload JSON records as a new in-memory table."""
    if not _lingodb_available:
        raise HTTPException(status_code=503, detail="lingodb native library not installed")
    try:
        import pandas as pd
        con = get_connection()
        df = pd.DataFrame(req.records)
        table = pa.Table.from_pandas(df)
        con.add_table(req.name, table)
        return {"message": f"Table '{req.name}' created with {len(req.records)} row(s)."}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/connect")
def connect_to_directory(req: ConnectRequest):
    """Switch the active connection to a persisted database directory."""
    global _connection
    if not _lingodb_available:
        raise HTTPException(status_code=503, detail="lingodb native library not installed")
    try:
        _connection = lingodb.connect_to_db(req.directory)
        return {"message": f"Connected to '{req.directory}'"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/tables")
def list_tables():
    """List available tables (best-effort via information_schema)."""
    con = get_connection()
    try:
        result = con.sql("SELECT table_name FROM information_schema.tables WHERE table_schema='main'")
        df = result.to_pandas()
        return {"tables": df["table_name"].tolist()}
    except Exception:
        # Fallback: information_schema may not be supported
        return {"tables": [], "note": "Table listing not supported by this build"}
