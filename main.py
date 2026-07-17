"""
main.py — FastAPI between the React UI and RAG system.
Run with: uvicorn main:app --host 127.0.0.1 --port 8000
"""

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil, os, tempfile
from dotenv import load_dotenv

load_dotenv()

from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_chroma import Chroma
from langchain_mistralai import MistralAIEmbeddings, ChatMistralAI
from langchain_core.prompts import ChatPromptTemplate

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # tighten in production
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── shared state ──────────────────────────────────────────────────────────────
embedding_model = MistralAIEmbeddings(model="mistral-embed")
model = ChatMistralAI(model="mistral-small-2603")

prompt = ChatPromptTemplate.from_messages([
    ("system",
     "You are an AI assistant. Use only the provided context to answer the question. "
     "If the answer is not present in the context, say: "
     "I could not find the answer in the document."),
    ("human", "Context: {context}\n\nQuestion: {question}"),
])

retriever = None   # set after a PDF is uploaded


# ── endpoints ─────────────────────────────────────────────────────────────────
@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    global retriever

    if file.content_type != "application/pdf":
        raise HTTPException(400, "Only PDF files are accepted.")

    # save to a temp file so PyPDFLoader can read it
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
        shutil.copyfileobj(file.file, tmp)
        tmp_path = tmp.name

    try:
        loader = PyPDFLoader(tmp_path)
        docs = loader.load()

        splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000, chunk_overlap=200
        )
        chunks = splitter.split_documents(docs)

        vector_store = Chroma.from_documents(
            documents=chunks,
            embedding=embedding_model,
            persist_directory="chroma-db",
        )

        retriever = vector_store.as_retriever(
            search_type="mmr",
            search_kwargs={"k": 4, "fetch_k": 10, "lambda_mult": 0.5},
        )
    finally:
        os.unlink(tmp_path)

    return {
        "message": f"'{file.filename}' indexed — {len(chunks)} chunks stored.",
        "chunks": len(chunks),
    }

class ChatRequest(BaseModel):
    question: str


@app.post("/chat")
async def chat(req: ChatRequest):
    if retriever is None:
        raise HTTPException(400, "No document indexed yet. Upload a PDF first.")

    docs = retriever.invoke(req.question)
    context = "\n\n".join(d.page_content for d in docs)

    final_prompt = prompt.invoke({"context": context, "question": req.question})
    response = model.invoke(final_prompt)

    return {"answer": response.content}


@app.get("/health")
def health():
    return {"status": "ok", "document_loaded": retriever is not None}