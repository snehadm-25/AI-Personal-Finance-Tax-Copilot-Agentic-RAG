import sys
import os

# Add backend folder to sys.path
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend"))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

# Override paths for Vercel serverless environment (writable /tmp)
if os.environ.get("VERCEL"):
    os.environ["DATABASE_URL"] = "sqlite:////tmp/app.db"
    os.environ["CHROMA_PERSIST_DIR"] = "/tmp/chroma_db"
    os.environ["UPLOAD_DIR"] = "/tmp/uploads"

from app.main import app
