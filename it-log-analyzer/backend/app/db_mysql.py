import os
from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime, func
from sqlalchemy.orm import declarative_base, sessionmaker
from dotenv import load_dotenv

load_dotenv()

MYSQL_USER = os.getenv("MYSQL_USER", "root")
MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD", "password")
MYSQL_HOST = os.getenv("MYSQL_HOST", "localhost")
MYSQL_PORT = os.getenv("MYSQL_PORT", "3306")
MYSQL_DATABASE = os.getenv("MYSQL_DATABASE", "it_log_analyzer")

DATABASE_URL = f"mysql+pymysql://{MYSQL_USER}:{MYSQL_PASSWORD}@{MYSQL_HOST}:{MYSQL_PORT}/{MYSQL_DATABASE}"

# Create Engine & Session Factory
engine = None
SessionLocal = None
Base = declarative_base()

class LogModel(Base):

    __tablename__ = "parsed_logs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    raw = Column(Text, nullable=False)
    timestamp = Column(String(100), nullable=True)
    level = Column(String(20), index=True, default="INFO")
    logger = Column(String(100), nullable=True)
    message = Column(Text, nullable=True)
    client_ip = Column(String(50), nullable=True)
    status_code = Column(Integer, nullable=True)
    created_at = Column(DateTime, server_default=func.now())

def init_mysql():
   
    global engine, SessionLocal
    try:
        engine = create_engine(DATABASE_URL, pool_pre_ping=True, connect_args={"connect_timeout": 3})
        Base.metadata.create_all(bind=engine)
        SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
        return True
    except Exception as e:
        print(f"[MySQL Notice] Could not connect to MySQL database server ({e}). Running in fallback mode.")
        return False

def save_logs_to_mysql(logs: list):
  
    if not SessionLocal:
        if not init_mysql():
            return {"status": "fallback", "message": "MySQL server unavailable. Demo data retained locally."}

    db = SessionLocal()
    try:
        db_entries = [
            LogModel(
                raw=log.get("raw", ""),
                timestamp=str(log.get("timestamp", "")),
                level=log.get("level", "INFO"),
                logger=log.get("logger"),
                message=log.get("message"),
                client_ip=log.get("client_ip"),
                status_code=log.get("status_code")
            )
            for log in logs
        ]
        db.add_all(db_entries)
        db.commit()
        return {"status": "success", "count": len(db_entries)}
    except Exception as e:
        db.rollback()
        return {"status": "error", "message": str(e)}
    finally:
        db.close()
