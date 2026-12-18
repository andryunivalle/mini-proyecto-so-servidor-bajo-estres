FROM python:3.11-slim

WORKDIR /workspace

RUN pip install --no-cache-dir \
    jupyterlab \
    ipykernel \
    psutil \
    matplotlib

RUN pip install --no-cache-dir \
    torch torchvision torchaudio \
    --index-url https://download.pytorch.org/whl/cpu

EXPOSE 8888

CMD ["jupyter", "lab", "--ip=0.0.0.0", "--port=8888", "--no-browser", "--allow-root", "--ServerApp.token=servidor123"]
