# IT Log Analyzer Backend Package

def get_parser():
    from app import parser
    return parser

def get_ai_analyzer():
    from app import ai_analyzer
    return ai_analyzer

def get_pipeline():
    from app import pipeline
    return pipeline
