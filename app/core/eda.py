import pandas as pd

CLASSIFICATION_MAX_UNIQUE = 20
HISTOGRAM_BINS = 10


def _is_classification(series: pd.Series) -> bool:
    if not pd.api.types.is_numeric_dtype(series):
        return True
    return series.nunique(dropna=True) <= CLASSIFICATION_MAX_UNIQUE


def _target_summary(series: pd.Series) -> dict:
    if _is_classification(series):
        counts = series.value_counts(dropna=False)
        proportions = series.value_counts(normalize=True, dropna=False)
        return {
            "type": "classification",
            "counts": counts.to_dict(),
            "proportions": proportions.round(4).to_dict(),
        }

    stats = series.describe()
    counts, bin_edges = pd.cut(series.dropna(), bins=HISTOGRAM_BINS, retbins=True)
    histogram = counts.value_counts(sort=False)
    return {
        "type": "regression",
        "stats": {
            "min": stats["min"],
            "max": stats["max"],
            "mean": stats["mean"],
            "median": series.median(),
            "std": stats["std"],
        },
        "histogram": {
            "bin_edges": bin_edges.tolist(),
            "counts": histogram.tolist(),
        },
    }


def compute_eda(df: pd.DataFrame, target: str | None = None) -> dict:
    eda = {
        "n_rows": len(df),
        "n_columns": len(df.columns),
        "columns": list(df.columns),
        "dtypes": {col: str(dtype) for col, dtype in df.dtypes.items()},
        "nulls": df.isnull().sum().to_dict(),
        "n_duplicate_rows": int(df.duplicated().sum()),
        "describe": df.describe(include="all").fillna("").to_dict(),
        "target_summary": None,
    }

    if target is not None and target in df.columns:
        eda["target_summary"] = _target_summary(df[target])

    return eda
