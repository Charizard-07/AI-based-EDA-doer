from groq import Groq
import os
import json
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

class AIAnalyst:
    def __init__(self):
        self.model = "llama-3.3-70b-versatile"

    async def analyze(self, profile: dict):
        profile_text = json.dumps(profile, indent=2)

        prompt = f"""
You are an expert data scientist performing Exploratory Data Analysis (EDA).
Analyze the following dataset column profiles and return a JSON object with recommendations for each column.

Dataset Profile:
{profile_text}

For each column, return a JSON object with these exact keys:
- "imputation": one of ["none", "mean", "median", "mode", "constant", "drop_rows"]
- "outlier": one of ["none", "iqr_cap", "zscore_cap", "drop_outliers"]
- "encoding": one of ["none", "label", "onehot"]
- "scaling": one of ["none", "standard", "minmax", "robust"]
- "drop": true or false
- "reason": a short plain English explanation of why you chose these settings

Rules:
- Use "mean" or "median" imputation only for numeric columns
- Use "mode" or "constant" for categorical columns
- Use "onehot" only if unique_count is less than 10
- Use "label" encoding if unique_count is between 10 and 50
- Recommend "drop" true if null_pct is above 70
- Use "standard" scaling for normally distributed numeric columns
- Use "minmax" scaling if the column has a known bounded range
- Use "none" for encoding and scaling on columns you recommend dropping

Return ONLY a valid JSON object. No explanation, no markdown, no code blocks.
The format must be exactly:
{{
  "column_name_1": {{
    "imputation": "...",
    "outlier": "...",
    "encoding": "...",
    "scaling": "...",
    "drop": false,
    "reason": "..."
  }},
  "column_name_2": {{...}}
}}
"""

        response = client.chat.completions.create(
            model=self.model,
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert data scientist. Always respond with valid JSON only, no markdown, no explanation."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.1,
        )

        raw = response.choices[0].message.content.strip()
        raw = raw.replace("```json", "").replace("```", "").strip()

        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            return self._fallback_recommendations(profile)

    def _fallback_recommendations(self, profile: dict):
        recommendations = {}
        for col, info in profile.items():
            is_numeric = info.get("is_numeric", False)
            null_pct = info.get("null_pct", 0)
            unique_count = info.get("unique_count", 0)

            recommendations[col] = {
                "imputation": "median" if is_numeric else "mode",
                "outlier": "iqr_cap" if is_numeric else "none",
                "encoding": "none" if is_numeric else ("onehot" if unique_count < 10 else "label"),
                "scaling": "standard" if is_numeric else "none",
                "drop": null_pct > 70,
                "reason": "Auto-generated fallback recommendation"
            }
        return recommendations