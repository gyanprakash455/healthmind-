-- Migration 017: Vector Embeddings for Context-Aware RAG

-- 1. Enable the pgvector extension to work with embedding vectors
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Create the document embeddings table
CREATE TABLE IF NOT EXISTS public.document_embeddings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    source_type text NOT NULL CHECK (source_type IN ('journal', 'mood_note', 'chat_message', 'assessment')),
    source_id text NOT NULL, -- The ID of the original record
    content text NOT NULL,
    embedding vector(1536), -- Assuming text-embedding-3-small (1536 dimensions)
    created_at timestamptz DEFAULT now()
);

-- 3. Create a HNSW index for fast nearest-neighbor search
CREATE INDEX IF NOT EXISTS document_embeddings_embedding_idx 
ON public.document_embeddings 
USING hnsw (embedding vector_cosine_ops);

CREATE INDEX IF NOT EXISTS idx_document_embeddings_user_id 
ON public.document_embeddings(user_id);

-- 4. Create the match_documents function for RAG retrieval
CREATE OR REPLACE FUNCTION match_documents (
    query_embedding vector(1536),
    match_threshold float,
    match_count int,
    p_user_id uuid
)
RETURNS TABLE (
    id uuid,
    source_type text,
    content text,
    similarity float
)
LANGUAGE sql STABLE
AS $$
    SELECT
        de.id,
        de.source_type,
        de.content,
        1 - (de.embedding <=> query_embedding) AS similarity
    FROM public.document_embeddings de
    WHERE de.user_id = p_user_id
      AND 1 - (de.embedding <=> query_embedding) > match_threshold
    ORDER BY de.embedding <=> query_embedding
    LIMIT match_count;
$$;

-- 5. Enforce RLS
ALTER TABLE public.document_embeddings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only view their own embeddings" ON public.document_embeddings FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Service roles can insert embeddings" ON public.document_embeddings FOR INSERT WITH CHECK (user_id = auth.uid());
