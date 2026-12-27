
# Tellix – AI-Powered Career Development Platform

<p align="center">
  An AI-powered platform designed to help job seekers optimize their CVs, analyze job descriptions, and improve their chances of passing Applicant Tracking Systems (ATS).
</p>

## Overview

Tellix is a graduation project that combines Artificial Intelligence, Natural Language Processing (NLP), and modern web technologies to simplify the job application process.

With over 90% of employers utilizing Applicant Tracking Systems (ATS) to filter candidate profiles, Tellix helps users create and improve their CVs, extract meaningful information from resumes and job descriptions, and evaluate how well a candidate's profile matches a specific job opportunity.

By leveraging fine-tuned Large Language Models (LLMs) and NLP techniques, Tellix transforms unstructured career documents into structured, actionable insights.

## Key Features

- **AI-Powered CV Analysis:** Analyze resumes and extract relevant professional information.
- **ATS Compatibility Scoring:** Evaluate CVs against job descriptions using cosine similarity and fuzzy matching.
- **Job Description Analysis:** Extract required skills, qualifications, and job responsibilities.
- **CV Optimization:** Provide context-aware insights to improve resume quality, impact, and job relevance.
- **Structured Information Extraction:** Convert unstructured resumes and job descriptions into structured JSON.
- **AI Integration:** Utilize fine-tuned language models for specialized career-related tasks.

## AI & Machine Learning

The project incorporates several AI and NLP techniques:

- Two-stage fine-tuning methodology (synthetic tuning followed by real-world augmentation) on **4,200 total CV samples**.
- NLP pipelines for processing resumes and job descriptions.
- Named Entity Recognition (NER) for identifying skills, job titles, and relevant entities.
- Automated structured JSON extraction.
- Fine-tuning Transformer-based Large Language Models (**Qwen 2.5** for parsing and **Llama 3 (8B)** for semantic optimization).
- Parameter-Efficient Fine-Tuning (PEFT) using LoRA.
- Objective quality assessment using an **LLM-as-a-Judge** framework alongside standard NLP evaluation metrics (Precision, Recall, and F1-score).

## Technology Stack

### Frontend
- React
- TypeScript

### Backend
- Node.js
- Express.js

### AI & Machine Learning
- Python
- PyTorch
- Hugging Face Transformers
- PEFT
- LoRA
- NLP
- Named Entity Recognition (NER)

## System Architecture

The platform integrates multiple components:

1. **Frontend:** Provides the user interface for CV management and job matching.
2. **Backend:** Handles application logic, APIs, and communication between services.
3. **NLP Pipeline:** Processes and extracts information from resumes and job descriptions.
4. **AI Models:** Generate structured outputs and support CV analysis and optimization.
5. **Evaluation:** Measures model performance and generated CV quality across multiple dimensions.

## My Contributions – Mahmoud Gasser

Focused on the NLP and AI engineering components of Tellix, particularly CV parsing, structured information extraction, and Large Language Model fine-tuning.

### 1. End-to-End NLP Pipeline Development
- Engineered end-to-end NLP pipelines to process and extract meaningful information from unstructured resumes and job descriptions.
- Developed automated document parsing and information extraction workflows.
- Transformed unstructured CV content into structured JSON outputs for downstream processing.

### 2. LLM Fine-Tuning
- Fine-tuned transformer-based Large Language Models using Parameter-Efficient Fine-Tuning (PEFT) and Low-Rank Adaptation (LoRA).
- Worked on specialized models for CV parsing and structured information extraction.
- Contributed to the two-stage training methodology involving synthetic data and real-world data augmentation.

### 3. Named Entity Recognition (NER)
- Implemented NLP techniques to identify and extract important entities from CVs and job descriptions.
- Focused on extracting skills, job titles, professional experience, and relevant qualifications.
- Improved the transformation of unstructured career documents into machine-readable information.

### 4. Model Evaluation & Optimization
- Evaluated information extraction performance using Precision, Recall, and F1-score.
- Conducted validation and testing on unseen real-world examples.
- Contributed to assessing model output quality and reliability.

### 5. Data Processing & Preparation
- Worked on dataset preparation, preprocessing, and structured data generation.
- Supported the development of training and evaluation datasets.
- Contributed to the data pipeline used for fine-tuning and evaluating specialized language models.

## Model Development & Evaluation

Specialized Transformer-based models were fine-tuned using LoRA across a two-stage methodology trained on **4,200 CV samples** to improve performance on structured information extraction and content refinement.

The development process included:

- Dataset preparation and preprocessing (synthetic tuning and curated real-world CVs/job descriptions).
- Model fine-tuning using PEFT.
- Validation and testing on unseen real-world examples.
- Evaluation using Precision, Recall, F1-score, and an LLM-as-a-Judge framework.

### Optimization Results

Evaluated across a diverse set of real-world resumes using the LLM-as-a-Judge framework, Tellix achieved an overall score of **82.14%**.

| Metric | Score / Result |
| :--- | :---: |
| **Effectiveness** | **91.43%** |
| **Impact** | **83.33%** |
| **Relevance** | **77.62%** |
| **Truthfulness** | **76.19%** |
| **Semantic Integrity** | **64.50%** |
| **Final Tellix Grade** | **82.14%** |

## Project Objectives

- Make CV optimization more accessible.
- Improve alignment between candidate profiles and job requirements.
- Apply practical NLP and LLM fine-tuning techniques to real-world problems.
- Integrate AI models into a full-stack software application.

## Academic Context

**Graduation Project**

**Team Members:**
- Yasmine Mohamed
- Mohamed Nasser
- Mohamed Saber
- Mahmoud Gasser

**Supervised by:**
- Dr. Salma El Gayar
- TA. Micheal El Amir
- Alshimaa Abdelaaty

**Computer Science Department**  
Faculty of Computer and Information Sciences (FCIS)  
Ain Shams University

---

<p align="center">
  <strong>Tellix – Bridging the Gap Between Talent and Opportunity Through AI.</strong>
</p>
