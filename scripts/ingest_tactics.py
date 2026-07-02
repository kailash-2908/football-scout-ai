import os
import glob
import uuid
from qdrant_client import QdrantClient
from qdrant_client.http import models as models
from sentence_transformers import SentenceTransformer
from dotenv import load_dotenv

load_dotenv()

QDRANT_HOST = os.getenv("QDRANT_HOST", "http://localhost:6333")
COLLECTION_NAME = "tactics"

def chunk_text(text, chunk_size=400, overlap=50):
    chunks = []
    for i in range(0, len(text), chunk_size - overlap):
        chunks.append(text[i:i + chunk_size])
    return chunks

def ingest_tactics():
    # 1. Initialize Clients
    client = QdrantClient(url=QDRANT_HOST)
    model = SentenceTransformer('all-MiniLM-L6-v2')

    # Create collection fresh if it exists
    if client.collection_exists(COLLECTION_NAME):
        client.delete_collection(collection_name=COLLECTION_NAME)

    client.create_collection(
        collection_name=COLLECTION_NAME,
        vectors_config=models.VectorParams(size=384, distance=models.Distance.COSINE),
    )
    print(f"Created collection: {COLLECTION_NAME}")

    # 2. Process Files
    kb_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'data', 'tactics_kb'))
    md_files = glob.glob(os.path.join(kb_path, "*.md"))

    all_points = []
    for file_path in md_files:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
            filename = os.path.basename(file_path)
            chunks = chunk_text(content)

            for idx, chunk in enumerate(chunks):
                vector = model.encode(chunk).tolist()
                all_points.append(models.PointStruct(
                    id=str(uuid.uuid4()),
                    vector=vector,
                    payload={"text": chunk, "source": filename}
                ))

    # 3. Upload to Qdrant
    if all_points:
        client.upsert(collection_name=COLLECTION_NAME, points=all_points)
        print(f"Successfully ingested {len(all_points)} chunks from {len(md_files)} files into Qdrant.")
    else:
        print("No files found to ingest.")

if __name__ == "__main__":
    print("Starting tactics KB ingestion...")
    ingest_tactics()
    print("Ingestion complete.")
