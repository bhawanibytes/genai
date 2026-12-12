# genai 

## Qdrant Vector
    - Indexing (Text)
    - Searching (Text)


## RAG

    1. Indexing Phase
       - Document Loading
       - Document Processing & Cleaning
       - Chunking
       - Embedding Model Selection
       - Embedding Dimensions Tuning
       - Embedding Conversion
       - Points Construction with Appropiate Payload
       - Indexing

    2. Searching Phase
       - Query Building
       - Query >> Query Embeddings
       - Query Embbedings cosine similiarity search in VectorStore
       - Extracting the similiar chunks

    3. Response Generation Phase
       - Context Building with  System Propmt and Retrived Chunks 
       - LLM call
       - Response