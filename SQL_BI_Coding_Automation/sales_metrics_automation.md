# Production Sales Metrics Automation System

## Overview
This is a complete, production-ready automated sales metrics system that runs 24/7, providing real-time dashboards, automated reports, and intelligent alerts.

## Architecture Components

```
Data Sources → ETL Pipeline → Data Warehouse → BI Layer → Alerts/Reports
    ↓              ↓             ↓            ↓           ↓
  CRM/ERP      Apache Airflow   PostgreSQL   Grafana    Email/Slack
  Salesforce      Python       SQL Views    Tableau     Teams
  CSV Files       dbt          Snowflake    Power BI    SMS
```

## Phase 1: Database Schema Setup

### Core Sales Tables Structure

```sql
-- Sales transactions table
CREATE TABLE sales_transactions (
    transaction_id BIGSERIAL PRIMARY KEY,
    customer_id INTEGER NOT NULL,
    salesperson_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    sale_date DATE NOT NULL,
    sale_amount DECIMAL(10,2) NOT NULL,
    quantity INTEGER NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    commission_rate DECIMAL(5,4) DEFAULT 0.05,
    region VARCHAR(50),
    channel VARCHAR(30), -- online, retail, partner
    status VARCHAR(20) DEFAULT 'completed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customers dimension table
CREATE TABLE customers (
    customer_id SERIAL PRIMARY KEY,
    customer_name VARCHAR(200) NOT NULL,
    customer_type VARCHAR(50), -- enterprise, smb, individual
    industry VARCHAR(100),
    country VARCHAR(50),
    acquisition_date DATE,
    lifetime_value DECIMAL(12,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Salesperson dimension table
CREATE TABLE salespeople (
    salesperson_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150),
    region VARCHAR(50),
    team VARCHAR(50),
    hire_date DATE,
    quota_monthly DECIMAL(10,2),
    commission_rate DECIMAL(5,4) DEFAULT 0.05,
    manager_id INTEGER,
    active BOOLEAN DEFAULT TRUE
);

-- Products dimension table
CREATE TABLE products (
    product_id SERIAL PRIMARY KEY,
    product_name VARCHAR(200) NOT NULL,
    category VARCHAR(100),
    subcategory VARCHAR(100),
    unit_price DECIMAL(10,2),
    cost DECIMAL(10,2),
    margin_percent DECIMAL(5,2),
    launch_date DATE,
    active BOOLEAN DEFAULT TRUE
);

-- Sales targets table
CREATE TABLE sales_targets (
    target_id SERIAL PRIMARY KEY,
    salesperson_id INTEGER,
    region VARCHAR(50),
    team VARCHAR(50),
    target_period DATE, -- first day of month/quarter
    target_amount DECIMAL(12,2),
    target_type VARCHAR(20), -- monthly, quarterly, annual
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Pre-aggregated Metrics Tables (For Performance)

```sql
-- Daily sales summary
CREATE TABLE daily_sales_summary (
    summary_date DATE PRIMARY KEY,
    total_revenue DECIMAL(12,2),
    total_transactions INTEGER,
    avg_deal_size DECIMAL(10,2),
    unique_customers INTEGER,
    top_performing_rep INTEGER,
    top_performing_product INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Monthly sales by rep
CREATE TABLE monthly_sales_by_rep (
    rep_id INTEGER,
    month_year DATE,
    total_sales DECIMAL(12,2),
    transactions_count INTEGER,
    quota_achievement_percent DECIMAL(5,2),
    commission_earned DECIMAL(10,2),
    PRIMARY KEY (rep_id, month_year)
);

-- Product performance metrics
CREATE TABLE product_performance_monthly (
    product_id INTEGER,
    month_year DATE,
    units_sold INTEGER,
    revenue DECIMAL(12,2),
    margin DECIMAL(12,2),
    growth_rate DECIMAL(5,2),
    PRIMARY KEY (product_id, month_year)
);
```

## Phase 2: ETL Pipeline with Apache Airflow

### Airflow DAG for Sales Data Processing

```python
# /opt/airflow/dags/sales_metrics_pipeline.py

from datetime import datetime, timedelta
from airflow import DAG
from airflow.operators.python_operator import PythonOperator
from airflow.operators.postgres_operator import PostgresOperator
from airflow.hooks.postgres_hook import PostgresHook
import pandas as pd
import logging

# Default arguments
default_args = {
    'owner': 'sales-analytics-team',
    'depends_on_past': False,
    'start_date': datetime(2024, 1, 1),
    'email_on_failure': True,
    'email_on_retry': False,
    'retries': 2,
    'retry_delay': timedelta(minutes=5),
    'email': ['sales-analytics@company.com']
}

# Create DAG
dag = DAG(
    'sales_metrics_pipeline',
    default_args=default_args,
    description='Automated Sales Metrics Processing',
    schedule_interval='@hourly',  # Run every hour
    catchup=False,
    max_active_runs=1
)

def extract_salesforce_data(**context):
    """Extract data from Salesforce API"""
    from simple_salesforce import Salesforce
    
    # Initialize Salesforce connection
    sf = Salesforce(
        username='your_username',
        password='your_password',
        security_token='your_token'
    )
    
    # Get recent opportunities
    query = """
    SELECT Id, AccountId, Amount, StageName, CloseDate, 
           OwnerId, Product2Id, Quantity, Discount
    FROM Opportunity 
    WHERE LastModifiedDate >= YESTERDAY
    """
    
    results = sf.query(query)
    
    # Convert to DataFrame
    df = pd.DataFrame(results['records'])
    df = df.drop('attributes', axis=1)
    
    # Save to temporary location
    df.to_csv('/tmp/salesforce_data.csv', index=False)
    logging.info(f"Extracted {len(df)} records from Salesforce")

def transform_and_load_data(**context):
    """Transform and load data into warehouse"""
    
    # Read extracted data
    df = pd.read_csv('/tmp/salesforce_data.csv')
    
    # Data transformations
    df['sale_date'] = pd.to_datetime(df['CloseDate']).dt.date
    df['sale_amount'] = pd.to_numeric(df['Amount'], errors='coerce')
    df['quantity'] = pd.to_numeric(df['Quantity'], errors='coerce').fillna(1)
    
    # Connect to PostgreSQL
    pg_hook = PostgresHook(postgres_conn_id='sales_warehouse')
    engine = pg_hook.get_sqlalchemy_engine()
    
    # Load data
    df.to_sql(
        'sales_transactions_staging', 
        engine, 
        if_exists='append', 
        index=False,
        method='multi'
    )
    
    logging.info(f"Loaded {len(df)} records to staging table")

def update_daily_summary(**context):
    """Update daily sales summary table"""
    
    pg_hook = PostgresHook(postgres_conn_id='sales_warehouse')
    
    summary_sql = """
    INSERT INTO daily_sales_summary (
        summary_date, total_revenue, total_transactions, 
        avg_deal_size, unique_customers
    )
    SELECT 
        CURRENT_DATE,
        SUM(sale_amount) as total_revenue,
        COUNT(*) as total_transactions,
        AVG(sale_amount) as avg_deal_size,
        COUNT(DISTINCT customer_id) as unique_customers
    FROM sales_transactions 
    WHERE sale_date = CURRENT_DATE
    ON CONFLICT (summary_date) 
    DO UPDATE SET 
        total_revenue = EXCLUDED.total_revenue,
        total_transactions = EXCLUDED.total_transactions,
        avg_deal_size = EXCLUDED.avg_deal_size,
        unique_customers = EXCLUDED.unique_customers;
    """
    
    pg_hook.run(summary_sql)
    logging.info("Updated daily sales summary")

def check_sales_alerts(**context):
    """Check for sales alerts and notifications"""
    
    pg_hook = PostgresHook(postgres_conn_id='sales_warehouse')
    
    # Check daily revenue vs target
    alert_sql = """
    SELECT 
        summary_date,
        total_revenue,
        (total_revenue / 50000.0) * 100 as target_achievement
    FROM daily_sales_summary 
    WHERE summary_date = CURRENT_DATE
    AND total_revenue < 40000; -- Alert if below 80% of 50k daily target
    """
    
    results = pg_hook.get_records(alert_sql)
    
    if results:
        # Send alert (integrate with your notification system)
        logging.warning(f"Daily revenue alert: {results}")
        send_slack_alert(f"⚠️ Daily revenue below target: ${results[0][1]:,.2f}")

def send_slack_alert(message):
    """Send alert to Slack"""
    import requests
    
    webhook_url = 'YOUR_SLACK_WEBHOOK_URL'
    payload = {
        'text': message,
        'channel': '#sales-alerts',
        'username': 'Sales Analytics Bot'
    }
    
    requests.post(webhook_url, json=payload)

# Define tasks
extract_task = PythonOperator(
    task_id='extract_salesforce_data',
    python_callable=extract_salesforce_data,
    dag=dag
)

transform_load_task = PythonOperator(
    task_id='transform_and_load_data',
    python_callable=transform_and_load_data,
    dag=dag
)

update_summary_task = PythonOperator(
    task_id='update_daily_summary',
    python_callable=update_daily_summary,
    dag=dag
)

check_alerts_task = PythonOperator(
    task_id='check_sales_alerts',
    python_callable=check_sales_alerts,
    dag=dag
)

# Set task dependencies
extract_task >> transform_load_task >> update_summary_task >> check_alerts_task
```

## Phase 3: Core Analytics SQL Views

### Key Performance Indicators Views

```sql
-- Real-time sales dashboard view
CREATE OR REPLACE VIEW v_sales_dashboard AS
WITH daily_metrics AS (
    SELECT 
        DATE_TRUNC('day', sale_date) as date,
        SUM(sale_amount) as daily_revenue,
        COUNT(*) as daily_transactions,
        AVG(sale_amount) as avg_deal_size,
        COUNT(DISTINCT customer_id) as unique_customers
    FROM sales_transactions 
    WHERE sale_date >= CURRENT_DATE - INTERVAL '30 days'
    GROUP BY DATE_TRUNC('day', sale_date)
),
mtd_metrics AS (
    SELECT 
        SUM(sale_amount) as mtd_revenue,
        COUNT(*) as mtd_transactions,
        AVG(sale_amount) as mtd_avg_deal
    FROM sales_transactions 
    WHERE DATE_TRUNC('month', sale_date) = DATE_TRUNC('month', CURRENT_DATE)
),
ytd_metrics AS (
    SELECT 
        SUM(sale_amount) as ytd_revenue,
        COUNT(*) as ytd_transactions
    FROM sales_transactions 
    WHERE DATE_TRUNC('year', sale_date) = DATE_TRUNC('year', CURRENT_DATE)
)
SELECT 
    d.*,
    m.mtd_revenue,
    m.mtd_transactions,
    m.mtd_avg_deal,
    y.ytd_revenue,
    y.ytd_transactions,
    CASE 
        WHEN LAG(d.daily_revenue) OVER (ORDER BY d.date) > 0 
        THEN ((d.daily_revenue - LAG(d.daily_revenue) OVER (ORDER BY d.date)) 
              / LAG(d.daily_revenue) OVER (ORDER BY d.date)) * 100
        ELSE 0 
    END as day_over_day_growth
FROM daily_metrics d
CROSS JOIN mtd_metrics m
CROSS JOIN ytd_metrics y
ORDER BY d.date DESC;

-- Top performers view
CREATE OR REPLACE VIEW v_top_performers AS
WITH rep_performance AS (
    SELECT 
        sp.salesperson_id,
        sp.name,
        sp.team,
        sp.region,
        COUNT(st.transaction_id) as deals_closed,
        SUM(st.sale_amount) as total_revenue,
        AVG(st.sale_amount) as avg_deal_size,
        SUM(st.sale_amount * st.commission_rate) as commission_earned,
        RANK() OVER (ORDER BY SUM(st.sale_amount) DESC) as revenue_rank
    FROM salespeople sp
    LEFT JOIN sales_transactions st ON sp.salesperson_id = st.salesperson_id
    WHERE st.sale_date >= DATE_TRUNC('month', CURRENT_DATE)
    AND sp.active = TRUE
    GROUP BY sp.salesperson_id, sp.name, sp.team, sp.region
)
SELECT 
    *,
    CASE 
        WHEN revenue_rank <= 5 THEN 'Top 5'
        WHEN revenue_rank <= 10 THEN 'Top 10'
        ELSE 'Others'
    END as performance_tier
FROM rep_performance
ORDER BY total_revenue DESC;

-- Sales funnel conversion view
CREATE OR REPLACE VIEW v_sales_funnel AS
WITH funnel_stages AS (
    SELECT 
        DATE_TRUNC('month', sale_date) as month,
        region,
        COUNT(CASE WHEN status = 'prospect' THEN 1 END) as prospects,
        COUNT(CASE WHEN status = 'qualified' THEN 1 END) as qualified,
        COUNT(CASE WHEN status = 'proposal' THEN 1 END) as proposals,
        COUNT(CASE WHEN status = 'negotiation' THEN 1 END) as negotiations,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as closed_won,
        SUM(CASE WHEN status = 'completed' THEN sale_amount ELSE 0 END) as revenue
    FROM sales_transactions 
    WHERE sale_date >= CURRENT_DATE - INTERVAL '12 months'
    GROUP BY DATE_TRUNC('month', sale_date), region
)
SELECT 
    *,
    CASE WHEN prospects > 0 THEN (qualified::FLOAT / prospects) * 100 ELSE 0 END as prospect_to_qualified,
    CASE WHEN qualified > 0 THEN (proposals::FLOAT / qualified) * 100 ELSE 0 END as qualified_to_proposal,
    CASE WHEN proposals > 0 THEN (closed_won::FLOAT / proposals) * 100 ELSE 0 END as proposal_to_close,
    CASE WHEN prospects > 0 THEN (closed_won::FLOAT / prospects) * 100 ELSE 0 END as overall_conversion
FROM funnel_stages
ORDER BY month DESC, region;

-- Revenue forecasting view
CREATE OR REPLACE VIEW v_revenue_forecast AS
WITH historical_trends AS (
    SELECT 
        DATE_TRUNC('month', sale_date) as month,
        SUM(sale_amount) as monthly_revenue,
        AVG(SUM(sale_amount)) OVER (
            ORDER BY DATE_TRUNC('month', sale_date) 
            ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
        ) as three_month_avg,
        LAG(SUM(sale_amount), 12) OVER (
            ORDER BY DATE_TRUNC('month', sale_date)
        ) as same_month_last_year
    FROM sales_transactions 
    WHERE sale_date >= CURRENT_DATE - INTERVAL '24 months'
    GROUP BY DATE_TRUNC('month', sale_date)
),
growth_rates AS (
    SELECT 
        *,
        CASE 
            WHEN same_month_last_year > 0 
            THEN ((monthly_revenue - same_month_last_year) / same_month_last_year) * 100
            ELSE 0 
        END as yoy_growth
    FROM historical_trends
)
SELECT 
    *,
    three_month_avg * (1 + (yoy_growth / 100)) as forecasted_next_month
FROM growth_rates
ORDER BY month DESC;
```

## Phase 4: Automated Reporting System

### Python Report Generator

```python
# /opt/reports/sales_report_generator.py

import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sqlalchemy import create_engine
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.image import MIMEImage
import io
import schedule
import time
from datetime import datetime, timedelta
import logging

class SalesReportGenerator:
    def __init__(self, db_connection_string, email_config):
        self.engine = create_engine(db_connection_string)
        self.email_config = email_config
        logging.basicConfig(level=logging.INFO)
        
    def generate_daily_report(self):
        """Generate and send daily sales report"""
        
        # Get today's metrics
        daily_query = """
        SELECT * FROM v_sales_dashboard 
        WHERE date = CURRENT_DATE
        """
        
        df_daily = pd.read_sql(daily_query, self.engine)
        
        # Get top performers
        performers_query = """
        SELECT name, total_revenue, deals_closed, avg_deal_size
        FROM v_top_performers 
        LIMIT 5
        """
        
        df_performers = pd.read_sql(performers_query, self.engine)
        
        # Create visualizations
        self.create_daily_charts(df_daily, df_performers)
        
        # Generate HTML report
        html_report = self.create_html_report(df_daily, df_performers)
        
        # Send email
        self.send_email_report(
            subject=f"Daily Sales Report - {datetime.now().strftime('%Y-%m-%d')}",
            html_content=html_report,
            recipients=['sales-team@company.com', 'executives@company.com']
        )
        
        logging.info("Daily report generated and sent")
    
    def create_daily_charts(self, df_daily, df_performers):
        """Create charts for daily report"""
        
        plt.style.use('seaborn-v0_8')
        fig, ((ax1, ax2), (ax3, ax4)) = plt.subplots(2, 2, figsize=(15, 10))
        
        # Revenue trend (last 30 days)
        trend_query = """
        SELECT date, daily_revenue 
        FROM v_sales_dashboard 
        ORDER BY date DESC 
        LIMIT 30
        """
        df_trend = pd.read_sql(trend_query, self.engine)
        
        ax1.plot(pd.to_datetime(df_trend['date']), df_trend['daily_revenue'])
        ax1.set_title('30-Day Revenue Trend')
        ax1.set_ylabel('Revenue ($)')
        ax1.tick_params(axis='x', rotation=45)
        
        # Top performers bar chart
        ax2.bar(df_performers['name'], df_performers['total_revenue'])
        ax2.set_title('Top 5 Performers (MTD)')
        ax2.set_ylabel('Revenue ($)')
        ax2.tick_params(axis='x', rotation=45)
        
        # Deal size distribution
        deal_size_query = """
        SELECT sale_amount FROM sales_transactions 
        WHERE sale_date >= CURRENT_DATE - INTERVAL '7 days'
        """
        df_deals = pd.read_sql(deal_size_query, self.engine)
        
        ax3.hist(df_deals['sale_amount'], bins=20, alpha=0.7)
        ax3.set_title('Deal Size Distribution (Last 7 Days)')
        ax3.set_xlabel('Deal Size ($)')
        ax3.set_ylabel('Frequency')
        
        # Conversion funnel
        funnel_query = """
        SELECT * FROM v_sales_funnel 
        WHERE month = DATE_TRUNC('month', CURRENT_DATE)
        ORDER BY region
        """
        df_funnel = pd.read_sql(funnel_query, self.engine)
        
        if not df_funnel.empty:
            funnel_data = df_funnel.groupby('region').agg({
                'prospects': 'sum',
                'qualified': 'sum', 
                'closed_won': 'sum'
            }).reset_index()
            
            x = range(len(funnel_data))
            width = 0.25
            
            ax4.bar([i - width for i in x], funnel_data['prospects'], 
                   width, label='Prospects', alpha=0.8)
            ax4.bar(x, funnel_data['qualified'], 
                   width, label='Qualified', alpha=0.8)
            ax4.bar([i + width for i in x], funnel_data['closed_won'], 
                   width, label='Closed Won', alpha=0.8)
            
            ax4.set_title('Sales Funnel by Region (MTD)')
            ax4.set_xlabel('Region')
            ax4.set_ylabel('Count')
            ax4.legend()
            ax4.set_xticks(x)
            ax4.set_xticklabels(funnel_data['region'], rotation=45)
        
        plt.tight_layout()
        plt.savefig('/tmp/daily_sales_charts.png', dpi=300, bbox_inches='tight')
        plt.close()
    
    def create_html_report(self, df_daily, df_performers):
        """Create HTML email report"""
        
        if df_daily.empty:
            today_revenue = 0
            today_transactions = 0
            mtd_revenue = 0
        else:
            today_revenue = df_daily.iloc[0]['daily_revenue'] or 0
            today_transactions = df_daily.iloc[0]['daily_transactions'] or 0
            mtd_revenue = df_daily.iloc[0]['mtd_revenue'] or 0
        
        html = f"""
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; margin: 20px; }}
                .header {{ background-color: #2E86AB; color: white; padding: 20px; text-align: center; }}
                .metrics {{ display: flex; justify-content: space-around; margin: 20px 0; }}
                .metric-box {{ background-color: #f0f0f0; padding: 15px; border-radius: 5px; text-align: center; }}
                .metric-value {{ font-size: 24px; font-weight: bold; color: #2E86AB; }}
                .table {{ border-collapse: collapse; width: 100%; margin: 20px 0; }}
                .table th, .table td {{ border: 1px solid #ddd; padding: 8px; text-align: left; }}
                .table th {{ background-color: #f2f2f2; }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Daily Sales Report</h1>
                <p>{datetime.now().strftime('%B %d, %Y')}</p>
            </div>
            
            <div class="metrics">
                <div class="metric-box">
                    <div class="metric-value">${today_revenue:,.2f}</div>
                    <div>Today's Revenue</div>
                </div>
                <div class="metric-box">
                    <div class="metric-value">{today_transactions:,}</div>
                    <div>Today's Transactions</div>
                </div>
                <div class="metric-box">
                    <div class="metric-value">${mtd_revenue:,.2f}</div>
                    <div>Month-to-Date Revenue</div>
                </div>
            </div>
            
            <h2>Top Performers (MTD)</h2>
            <table class="table">
                <tr>
                    <th>Sales Rep</th>
                    <th>Revenue</th>
                    <th>Deals Closed</th>
                    <th>Avg Deal Size</th>
                </tr>
        """
        
        for _, row in df_performers.iterrows():
            html += f"""
                <tr>
                    <td>{row['name']}</td>
                    <td>${row['total_revenue']:,.2f}</td>
                    <td>{row['deals_closed']}</td>
                    <td>${row['avg_deal_size']:,.2f}</td>
                </tr>
            """
        
        html += """
            </table>
            
            <h2>Visual Analytics</h2>
            <p>See attached charts for detailed visual analysis.</p>
            
            <hr>
            <p><small>This is an automated report generated by the Sales Analytics System.</small></p>
        </body>
        </html>
        """
        
        return html
    
    def send_email_report(self, subject, html_content, recipients):
        """Send email with report"""
        
        msg = MIMEMultipart('related')
        msg['Subject'] = subject
        msg['From'] = self.email_config['from']
        msg['To'] = ', '.join(recipients)
        
        # Add HTML content
        msg.attach(MIMEText(html_content, 'html'))
        
        # Add chart image
        try:
            with open('/tmp/daily_sales_charts.png', 'rb') as f:
                img_data = f.read()
                image = MIMEImage(img_data)
                image.add_header('Content-Disposition', 'attachment; filename="sales_charts.png"')
                msg.attach(image)
        except FileNotFoundError:
            logging.warning("Chart image not found")
        
        # Send email
        try:
            server = smtplib.SMTP(self.email_config['smtp_server'], self.email_config['port'])
            server.starttls()
            server.login(self.email_config['username'], self.email_config['password'])
            server.send_message(msg)
            server.quit()
            logging.info(f"Report sent to {recipients}")
        except Exception as e:
            logging.error(f"Failed to send email: {e}")
    
    def generate_weekly_executive_report(self):
        """Generate comprehensive weekly report for executives"""
        
        # Weekly metrics query
        weekly_query = """
        WITH weekly_metrics AS (
            SELECT 
                DATE_TRUNC('week', sale_date) as week,
                SUM(sale_amount) as weekly_revenue,
                COUNT(*) as weekly_transactions,
                AVG(sale_amount) as avg_deal_size,
                COUNT(DISTINCT customer_id) as unique_customers
            FROM sales_transactions 
            WHERE sale_date >= CURRENT_DATE - INTERVAL '8 weeks'
            GROUP BY DATE_TRUNC('week', sale_date)
            ORDER BY week DESC
        )
        SELECT *, 
               LAG(weekly_revenue) OVER (ORDER BY week) as prev_week_revenue,
               ((weekly_revenue - LAG(weekly_revenue) OVER (ORDER BY week)) 
                / LAG(weekly_revenue) OVER (ORDER BY week)) * 100 as wow_growth
        FROM weekly_metrics
        """
        
        df_weekly = pd.read_sql(weekly_query, self.engine)
        
        # Generate comprehensive report with forecasting
        self.create_executive_charts(df_weekly)
        html_report = self.create_executive_html_report(df_weekly)
        
        self.send_email_report(
            subject=f"Weekly Executive Sales Report - Week of {datetime.now().strftime('%Y-%m-%d')}",
            html_content=html_report,
            recipients=['ceo@company.com', 'cfo@company.com', 'vp-sales@company.com']
        )
        
        logging.info("Weekly executive report generated and sent")

# Configuration
EMAIL_CONFIG = {
    'smtp_server': 'smtp.gmail.com',
    'port': 587,
    'username': 'your-email@company.com',
    'password': 'your-app-password',
    'from': 'sales-analytics@company.com'
}

DB_CONNECTION = 'postgresql://user:password@localhost:5432/sales_warehouse'

# Initialize report generator
report_generator = SalesReportGenerator(DB_CONNECTION, EMAIL_CONFIG)

# Schedule reports
schedule.every().day.at("08:00").do(report_generator.generate_daily_report)
schedule.every().monday.at("07:00").do(report_generator.generate_weekly_executive_report)

# Run scheduler
if __name__ == "__main__":
    logging.info("Sales report scheduler started")
    while True:
        schedule.run_pending()
        time.sleep(60)  # Check every minute
```

## Phase 5: Real-time Dashboard Setup (Grafana)

### Grafana Dashboard Configuration

```json
{
  "dashboard": {
    "title": "Sales Performance Dashboard",
    "tags": ["sales", "revenue", "kpi"],
    "timezone": "browser",
    "panels": [
      {
        "title": "Today's Revenue",
        "type": "stat",
        "targets": [
          {
            "rawSql": "SELECT SUM(sale_amount) as revenue FROM sales_transactions WHERE sale_date = CURRENT_DATE",
            "format": "table"
          }
        ],
        "fieldConfig": {
          "defaults": {
            "color": {
              "mode": "thresholds"
            },
            "thresholds": {
              "steps": [
                {"color": "red", "value": 0},
                {"color": "yellow", "value": 25000},
                {"color": "green", "value": 50000}
              ]
            },
            "unit": "currencyUSD"
          }
        }
      },
      {
        "title": "Revenue Trend (30 Days)",
        "type": "graph",
        "targets": [
          {
            "rawSql": "SELECT sale_date as time, SUM(sale_amount) as revenue FROM sales_transactions WHERE sale_date >= CURRENT_DATE - INTERVAL '30 days' GROUP BY sale_date ORDER BY sale_date",
            "format": "time_series"
          }
        ]
      },
      {
        "title": "Top Performers",
        "type": "table",
        "targets": [
          {
            "rawSql": "SELECT name, total_revenue, deals_closed FROM v_top_performers LIMIT 10",
            "format": "table"
          }
        ]
      },
      {
        "title": "Sales by Region",
        "type": "piechart",
        "targets": [
          {
            "rawSql": "SELECT region, SUM(sale_amount) as revenue FROM sales_transactions WHERE sale_date >= DATE_TRUNC('month', CURRENT_DATE) GROUP BY region",
            "format": "table"
          }
        ]
      }
    ],
    "time": {