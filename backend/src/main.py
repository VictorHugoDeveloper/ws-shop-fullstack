from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.database import close_pool, init_pool
from src.routes.cart import router as cart_router
from src.routes.products import router as products_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_pool()
    yield
    close_pool()


app = FastAPI(
    title="WS Shop API",
    version="1.0.0",
    description=(
        "API do mini e-commerce WS Shop. "
        "Endpoints para catálogo de produtos e carrinho de compras com suporte a cupons de desconto."
    ),
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products_router)
app.include_router(cart_router)


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "ok"}
