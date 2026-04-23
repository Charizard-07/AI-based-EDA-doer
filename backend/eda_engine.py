import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, MinMaxScaler, LabelEncoder

class EDAEngine:
    def __init__(self, df: pd.DataFrame):
        self.df = df.copy()

    def profile_dataframe(self):
        profile = {}
        for col in self.df.columns:
            col_data = self.df[col]
            dtype = str(col_data.dtype)
            null_count = int(col_data.isnull().sum())
            null_pct = round(null_count / len(col_data) * 100, 2)
            unique_count = int(col_data.nunique())

            col_profile = {
                "column": col,
                "dtype": dtype,
                "null_count": null_count,
                "null_pct": null_pct,
                "unique_count": unique_count,
                "total_rows": len(col_data)
            }

            if pd.api.types.is_numeric_dtype(col_data):
                col_profile.update({
                    "mean": round(float(col_data.mean()), 4) if not col_data.isnull().all() else None,
                    "median": round(float(col_data.median()), 4) if not col_data.isnull().all() else None,
                    "std": round(float(col_data.std()), 4) if not col_data.isnull().all() else None,
                    "min": round(float(col_data.min()), 4) if not col_data.isnull().all() else None,
                    "max": round(float(col_data.max()), 4) if not col_data.isnull().all() else None,
                    "is_numeric": True
                })
            else:
                col_profile.update({
                    "sample_values": col_data.dropna().unique()[:5].tolist(),
                    "is_numeric": False
                })

            profile[col] = col_profile
        return profile

    def apply_transforms(self, transforms: dict):
        df = self.df.copy()
        audit_log = []

        for col, config in transforms.items():
            if col not in df.columns:
                continue

            if config.get("drop"):
                df.drop(columns=[col], inplace=True)
                audit_log.append({"column": col, "action": "dropped"})
                continue

            # Missing value imputation
            if df[col].isnull().sum() > 0:
                strategy = config.get("imputation", "none")
                if strategy == "mean" and pd.api.types.is_numeric_dtype(df[col]):
                    val = df[col].mean()
                    df[col].fillna(val, inplace=True)
                    audit_log.append({"column": col, "action": f"filled nulls with mean ({round(val, 2)})"})
                elif strategy == "median" and pd.api.types.is_numeric_dtype(df[col]):
                    val = df[col].median()
                    df[col].fillna(val, inplace=True)
                    audit_log.append({"column": col, "action": f"filled nulls with median ({round(val, 2)})"})
                elif strategy == "mode":
                    val = df[col].mode()[0]
                    df[col].fillna(val, inplace=True)
                    audit_log.append({"column": col, "action": f"filled nulls with mode ({val})"})
                elif strategy == "constant":
                    val = config.get("constant_value", 0)
                    df[col].fillna(val, inplace=True)
                    audit_log.append({"column": col, "action": f"filled nulls with constant ({val})"})
                elif strategy == "drop_rows":
                    before = len(df)
                    df.dropna(subset=[col], inplace=True)
                    audit_log.append({"column": col, "action": f"dropped {before - len(df)} rows with nulls"})

            # Outlier treatment
            if pd.api.types.is_numeric_dtype(df[col]):
                outlier = config.get("outlier", "none")
                if outlier == "iqr_cap":
                    Q1 = df[col].quantile(0.25)
                    Q3 = df[col].quantile(0.75)
                    IQR = Q3 - Q1
                    lower, upper = Q1 - 1.5 * IQR, Q3 + 1.5 * IQR
                    df[col] = df[col].clip(lower, upper)
                    audit_log.append({"column": col, "action": f"outliers capped via IQR [{round(lower,2)}, {round(upper,2)}]"})
                elif outlier == "zscore_cap":
                    mean, std = df[col].mean(), df[col].std()
                    df[col] = df[col].clip(mean - 3*std, mean + 3*std)
                    audit_log.append({"column": col, "action": "outliers capped via z-score (±3σ)"})
                elif outlier == "drop_outliers":
                    Q1 = df[col].quantile(0.25)
                    Q3 = df[col].quantile(0.75)
                    IQR = Q3 - Q1
                    before = len(df)
                    df = df[(df[col] >= Q1 - 1.5*IQR) & (df[col] <= Q3 + 1.5*IQR)]
                    audit_log.append({"column": col, "action": f"dropped {before - len(df)} outlier rows"})

            # Encoding
            encoding = config.get("encoding", "none")
            if encoding == "label":
                le = LabelEncoder()
                df[col] = le.fit_transform(df[col].astype(str))
                audit_log.append({"column": col, "action": "label encoded"})
            elif encoding == "onehot":
                dummies = pd.get_dummies(df[col], prefix=col)
                df = pd.concat([df.drop(columns=[col]), dummies], axis=1)
                audit_log.append({"column": col, "action": f"one-hot encoded into {len(dummies.columns)} columns"})

            # Scaling
            if col in df.columns and pd.api.types.is_numeric_dtype(df[col]):
                scaling = config.get("scaling", "none")
                if scaling == "standard":
                    scaler = StandardScaler()
                    df[col] = scaler.fit_transform(df[[col]])
                    audit_log.append({"column": col, "action": "standard scaled (mean=0, std=1)"})
                elif scaling == "minmax":
                    scaler = MinMaxScaler()
                    df[col] = scaler.fit_transform(df[[col]])
                    audit_log.append({"column": col, "action": "min-max scaled to [0, 1]"})
                elif scaling == "robust":
                    from sklearn.preprocessing import RobustScaler
                    scaler = RobustScaler()
                    df[col] = scaler.fit_transform(df[[col]])
                    audit_log.append({"column": col, "action": "robust scaled (median-based)"})

        return df, audit_log