import plotly.graph_objects as go
import plotly.express as px
import pandas as pd
import numpy as np
from .repositories import RepositoryFactory

class SimplePharmacyDashboard:
    def __init__(self):
        self.repo = RepositoryFactory.get_medicine_repo()
    
    # 1. Топ ліків - вертикальна стовпчикова
    def create_chart1_top_medicines(self, limit=10):
        data = list(self.repo.get_top_selling_medicines(limit))
        df = pd.DataFrame(data)
        
        if df.empty:
            return self._empty_chart("Немає даних про продажі ліків")
        
        df = df.sort_values('total_sold', ascending=True)
        
        df['short_name'] = df['medicine__medicine_name'].apply(
            lambda x: (x[:20] + '...') if len(x) > 20 else x
        )
        
        fig = go.Figure()
        
        fig.add_trace(go.Bar(
            x=df['short_name'],
            y=df['total_sold'],
            name='Продано одиниць',
            marker_color='#1f77b4',
            text=df['total_sold'],
            textposition='auto',
            hoverinfo='text',
            hovertext=[f"<b>{name}</b><br>Продано: {count} од.<br>Виручка: {rev:,.0f} грн" 
                      for name, count, rev in zip(df['medicine__medicine_name'], 
                                                 df['total_sold'], 
                                                 df['total_revenue'])]
        ))
        
        fig.update_layout(
            title=f'Топ-{len(df)} ліків за продажами',
            xaxis_title='Ліки',
            yaxis_title='Кількість проданих',
            height=400,
            showlegend=False,
            xaxis={'categoryorder': 'array', 'categoryarray': df['short_name'].tolist()}
        )
        
        return fig
    
    # 2. Продажі по категоріях - кругова
    def create_chart2_category_sales(self):
        data = list(self.repo.get_sales_by_category())
        df = pd.DataFrame(data)
        
        if df.empty:
            return self._empty_chart("Немає даних по категоріям")
        
        # Сортуємо за сумою
        df = df.sort_values('total_amount', ascending=True)
        
        fig = px.pie(
            df,
            values='total_amount',
            names='medicine__category',
            title='Розподіл продажів по категоріях',
            hole=0.4
        )
        
        fig.update_layout(height=400)
        return fig
    
    # 3. Місячні продажі - лінійний
    def create_chart3_monthly_sales(self, year=None):
        data = list(self.repo.get_monthly_sales(year))
        df = pd.DataFrame(data)
        
        if df.empty:
            return self._empty_chart(f"Немає даних за {year if year else 'період'}")
        
        df['month'] = df['month'].astype(int)
        df['year'] = df['year'].astype(int)
        
        months = ['Січ','Лют','Бер','Кві','Тра','Чер','Лип','Сер','Вер','Жов','Лис','Гру']
        df['month_name'] = df['month'].apply(lambda x: months[x-1] if 1 <= x <= 12 else str(x))
        
        # порядок сортування
        df['sort_order'] = df['year'] * 100 + df['month']
        df = df.sort_values('sort_order')
        df['period'] = df['month_name'] + ' ' + df['year'].astype(str)
        
        fig = px.line(
            df,
            x='period',
            y='total_amount',
            title=f'Місячні продажі {year if year else ""}',
            markers=True,
            line_shape='spline'
        )
        
        fig.update_traces(line=dict(width=3))
        fig.update_layout(height=400, xaxis_title='Період', yaxis_title='Сума, грн')
        
        return fig
    
    # 4. Активні клієнти - горизонтальна стовпчикова
    def create_chart4_active_customers(self, min_orders=1):
        data = list(self.repo.get_active_customers(min_orders))
        df = pd.DataFrame(data)
        
        if df.empty:
            return self._empty_chart(f"Немає клієнтів з {min_orders}+ покупками")
        
        df = df.sort_values('order_count', ascending=True)
        
        # кількість
        if len(df) > 15:
            df = df.tail(15)
        
        # Обрізаю імена
        df['display_name'] = df['name'].apply(
            lambda x: (x[:15] + '...') if len(x) > 15 else x
        )
        
        fig = go.Figure()
        
        fig.add_trace(go.Bar(
            y=df['display_name'],
            x=df['order_count'],
            orientation='h',
            name='Кількість покупок',
            marker_color='#2ca02c',
            text=df['order_count'],
            textposition='auto',
            hoverinfo='text',
            hovertext=[f"<b>{name}</b><br>Покупок: {count}" 
                      for name, count in zip(df['name'], df['order_count'])]
        ))
        
        fig.update_layout(
            title=f'Активні клієнти ({min_orders}+ покупок)',
            xaxis_title='Кількість покупок',
            height=max(300, len(df) * 25),
            showlegend=False,
            yaxis={'categoryorder': 'array', 'categoryarray': df['display_name'].tolist()}
        )
        
        return fig
    
    # 5. Постачальники - стовпчикова
    def create_chart5_suppliers(self, min_deliveries=1):
        data = list(self.repo.get_suppliers_with_min_deliveries(min_deliveries))
        df = pd.DataFrame(data)
        
        if df.empty:
            return self._empty_chart(f"Немає постачальників з {min_deliveries}+ доставками")
        
        df = df.sort_values('delivery_count', ascending=True)
        
        df['short_name'] = df['name'].apply(
            lambda x: (x[:15] + '...') if len(x) > 15 else x
        )
        
        fig = go.Figure()
        
        fig.add_trace(go.Bar(
            x=df['short_name'],
            y=df['delivery_count'],
            name='Доставок',
            marker_color='#9467bd',
            text=df['delivery_count'],
            textposition='auto',
            hoverinfo='text',
            hovertext=[f"<b>{name}</b><br>Доставок: {count}" 
                      for name, count in zip(df['name'], df['delivery_count'])]
        ))
        
        fig.update_layout(
            title=f'Постачальники ({min_deliveries}+ доставок)',
            xaxis_title='Постачальник',
            yaxis_title='Кількість доставок',
            height=400,
            showlegend=False,
            xaxis={'tickangle': 45, 'categoryorder': 'array', 'categoryarray': df['short_name'].tolist()}
        )
        
        return fig
    
    # 6. Ціни по категоріях - точковий
    def create_chart6_category_prices(self):
        data = list(self.repo.get_category_price_stats())
        df = pd.DataFrame(data)
        
        if df.empty:
            return self._empty_chart("Немає даних по категоріям")
        
        fig = px.scatter(
            df,
            x='category',
            y='avg_price',
            size='count',
            color='avg_price',
            title='Ціни ліків по категоріях',
            labels={'category': 'Категорія', 'avg_price': 'Середня ціна', 'count': 'Кількість ліків'},
            hover_data=['min_price', 'max_price']
        )
        
        fig.update_layout(
            height=400,
            xaxis_title='Категорія',
            yaxis_title='Середня ціна, грн',
            xaxis={'tickangle': 45}
        )
        
        return fig
    
    def _empty_chart(self, message="Немає даних"):
        fig = go.Figure()
        fig.add_annotation(
            text=message,
            xref="paper", yref="paper",
            x=0.5, y=0.5,
            showarrow=False,
            font=dict(size=16, color="gray")
        )
        fig.update_layout(
            height=400,
            xaxis=dict(showgrid=False, zeroline=False, showticklabels=False),
            yaxis=dict(showgrid=False, zeroline=False, showticklabels=False),
            plot_bgcolor='white'
        )
        return fig