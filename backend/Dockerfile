FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# lingodb native wheel must be available at build time or mounted at runtime.
# Uncomment and adjust the path if building from source:
# COPY lingodb_wheel/ /tmp/lingodb_wheel/
# RUN pip install /tmp/lingodb_wheel/*.whl

COPY main.py .

EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
