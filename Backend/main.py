from fastapi import FastAPI , UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import numpy as np
import joblib
import io

app = FastAPI(title="Customer Segmentation API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


try:
    model = joblib.load("kmeans_mall_model.pkl")
except FileNotFoundError:
    model = None
    print(f"ERROR: Model file not found at:")

@app.get('/')
def home():
    return {"message":"Backend server is wroking"}


PERSONA_MAP = {
    0: {"name": "Standard Buyers", "color": "#ec4899", "action": "Festive season sales & regular discount coupons"},
    1: {"name": "VIP Customers", "color": "#3b82f6", "action": "Exclusive luxury launches & VIP concierge"},
    2: {"name": "Careless Spenders", "color": "#06b6d4", "action": "Promote trending items & zero-cost EMI"},
    3: {"name": "Careful Savers", "color": "#16a34a", "action": "High-value cashback & wealth/savings offers"},
    4: {"name": "Budget Conscious", "color": "#ef4444", "action": "Clearance sales & bulk flat discount deals"}
}

class SinglePredictRequest(BaseModel):
    income: float
    spending_score: float

@app.post("/predict-single")
def predict_single(data: SinglePredictRequest):
    input_data = np.array([[data.income, data.spending_score]])
    cluster_idx = int(model.predict(input_data)[0])
    persona = PERSONA_MAP.get(cluster_idx, {"name": f"Cluster {cluster_idx}", "color": "#6b7280", "action": "N/A"})
    return {
        "cluster": cluster_idx,
        "persona": persona["name"],
        "color": persona["color"],
        "recommended_action": persona["action"]
    }

@app.post("/upload-csv")
async def upload_csv(file:UploadFile = File(...)):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are allowed.")

    contents = await file.read()
    df = pd.read_csv(io.StringIO(contents.decode('utf-8')))

    # Expected column matching
    income_col = next((c for c in df.columns if 'income' in c.lower()), None)
    score_col = next((c for c in df.columns if 'spending' in c.lower() or 'score' in c.lower()), None)

    if not income_col or not score_col:
        raise HTTPException(status_code=400, detail="CSV must contain Annual Income and Spending Score columns.")

    # Extract features & predict
    X = df[[income_col, score_col]].values
    clusters = model.predict(X)
    df['Cluster'] = clusters

    # Format points for React Recharts
    points = []
    for _, row in df.iterrows():
        c_id = int(row['Cluster'])
        points.append({
            "income": float(row[income_col]),
            "score": float(row[score_col]),
            "cluster": c_id,
            "clusterName": PERSONA_MAP[c_id]["name"],
            "color": PERSONA_MAP[c_id]["color"]
        })

    # Centroids format
    centroids = []
    for idx, center in enumerate(model.cluster_centers_):
        centroids.append({
            "cluster": idx,
            "income": round(float(center[0]), 2),
            "score": round(float(center[1]), 2),
            "name": f"Centroid {idx + 1}"
        })

    # Summary statistics
    summary = []
    cluster_counts = df['Cluster'].value_counts()
    total_customers = len(df)

    for c_id, count in cluster_counts.items():
        summary.append({
            "cluster": int(c_id),
            "name": PERSONA_MAP[c_id]["name"],
            "color": PERSONA_MAP[c_id]["color"],
            "count": int(count),
            "percentage": round((count / total_customers) * 100, 1),
            "action": PERSONA_MAP[c_id]["action"]
        })

    return {
        "total_records": total_customers,
        "points": points,
        "centroids": centroids,
        "summary": sorted(summary, key=lambda x: x["cluster"])
    }