from bokeh.plotting import figure
from bokeh.models import ColumnDataSource, HoverTool
from bokeh.palettes import Category10, Category20, Viridis256
from bokeh.transform import factor_cmap, linear_cmap
import pandas as pd
import numpy as np
from decimal import Decimal
from .repositories import RepositoryFactory

class PharmacyBokehDashboard:
    def __init__(self):
        self.repo = RepositoryFactory.get_medicine_repo()
    
    # 1. Топ ліків - вертикальна стовпчикова (Bokeh)
    def create_chart1_top_medicines(self, limit=10):
        data = list(self.repo.get_top_selling_medicines(limit))
        df = pd.DataFrame(data)
        
        if df.empty:
            return self._empty_chart()
        
        df = self._convert_decimals_to_float(df)
        
        medicines = []
        seen = set()
        for name in df['medicine__medicine_name']:
            if name not in seen:
                medicines.append(name)
                seen.add(name)
        
        source = ColumnDataSource(df)
        
        p = figure(
            x_range=medicines,
            title=f'Топ-{limit} ліків за продажами',
            toolbar_location="above",
            tools="pan,wheel_zoom,box_zoom,reset,save",
            height=400
        )
        
        mapper = linear_cmap(
            field_name='total_sold',
            palette=Viridis256,
            low=df['total_sold'].min(),
            high=df['total_sold'].max()
        )
        
        p.vbar(
            x='medicine__medicine_name', 
            top='total_sold', 
            width=0.7, 
            source=source,
            line_color='white',
            fill_color=mapper
        )
        
        p.xgrid.grid_line_color = None
        p.y_range.start = 0
        p.xaxis.major_label_orientation = np.pi/4
        
        hover = HoverTool(tooltips=[
            ("Ліки", "@medicine__medicine_name"),
            ("Продано", "@total_sold{0,0} од."),
            ("Виручка", "@total_revenue{0,0} грн")
        ])
        p.add_tools(hover)
        
        return p
    
    # 2. Продажі по категоріях - кругова
    def create_chart2_category_sales(self):
        data = list(self.repo.get_sales_by_category())
        df = pd.DataFrame(data)
        
        if df.empty:
            return self._empty_chart()
        
        df = self._convert_decimals_to_float(df)
        
        # Групуємо дрібні категорії
        if len(df) > 8:
            top = df.nlargest(7, 'total_amount')
            other_sum = df.iloc[7:]['total_amount'].sum()
            other_row = pd.DataFrame([{
                'medicine__category': 'Інші',
                'total_amount': other_sum
            }])
            df = pd.concat([top, other_row])
        
        # кути для кругової діаграми
        total = df['total_amount'].sum()
        df['angle'] = df['total_amount'] / total * 2 * np.pi
        df['end_angle'] = df['angle'].cumsum()
        df['start_angle'] = df['end_angle'].shift(fill_value=0)
        
        # Використовуємо палітру правильної довжини
        palette_size = min(len(df), 20)
        palette = Category20[palette_size] if palette_size >= 3 else ['#1f77b4', '#ff7f0e', '#2ca02c']
        df['color'] = palette[:len(df)]
        
        source = ColumnDataSource(df)
        
        p = figure(
            title='Продажі по категоріях',
            toolbar_location=None,
            tools="hover",
            tooltips="@medicine__category: @total_amount{0,0} грн",
            height=400
        )
        
        p.wedge(
            x=0, y=1, radius=0.4,
            start_angle='start_angle',
            end_angle='end_angle',
            line_color="white",
            fill_color='color',
            source=source
        )
        
        p.axis.visible = False
        p.grid.grid_line_color = None
        
        return p
    
    # 3. Місячні продажі - лінійний
    def create_chart3_monthly_sales(self, year=None):
        data = list(self.repo.get_monthly_sales(year))
        df = pd.DataFrame(data)
        
        if df.empty:
            return self._empty_chart()
        
        df = self._convert_decimals_to_float(df)
        
        # ФІКС: Конвертуємо місяць в int
        df['month'] = df['month'].astype(int)
        df['year'] = df['year'].astype(int)
        
        months = ['Січ', 'Лют', 'Бер', 'Кві', 'Тра', 'Чер', 
                 'Лип', 'Сер', 'Вер', 'Жов', 'Лис', 'Гру']
        
        # Створюємо мітки для осі X
        df['month_label'] = df.apply(
            lambda row: f"{months[int(row['month'])-1]} {int(row['year'])}" 
            if 1 <= int(row['month']) <= 12 else f"Міс {int(row['month'])} {int(row['year'])}",
            axis=1
        )
        
        # Сортуємо за датою
        df = df.sort_values(['year', 'month'])
        
        source = ColumnDataSource(df)
        
        p = figure(
            x_range=df['month_label'].tolist(),
            title=f'Місячні продажі {year if year else ""}',
            toolbar_location="above",
            tools="pan,wheel_zoom,box_zoom,reset,save",
            height=400
        )
        
        p.line(
            x='month_label', 
            y='total_amount', 
            source=source,
            line_width=3,
            color='navy',
            legend_label='Сума продажів'
        )
        
        p.circle(
            x='month_label', 
            y='total_amount', 
            source=source,
            size=10,
            color='orange'
        )
        
        hover = HoverTool(tooltips=[
            ("Період", "@month_label"),
            ("Сума", "@total_amount{0,0} грн"),
            ("Продажів", "@total_sales")
        ])
        p.add_tools(hover)
        
        p.xaxis.major_label_orientation = np.pi/4
        
        return p
    
    # 4. Активні клієнти - горизонтальна
    def create_chart4_active_customers(self, min_orders=1):
        data = list(self.repo.get_active_customers(min_orders))
        df = pd.DataFrame(data)
        
        if df.empty:
            return self._empty_chart()
        
        # Обмежуємо кількість для відображення
        if len(df) > 15:
            df = df.head(15)
        
        # Переконаємося, що імена унікальні
        unique_names = []
        seen_names = set()
        for name in df['name']:
            if name not in seen_names:
                unique_names.append(name)
                seen_names.add(name)
        
        source = ColumnDataSource(df)
        
        p = figure(
            y_range=list(reversed(unique_names)),
            title=f'Клієнти з {min_orders}+ покупками',
            toolbar_location="above",
            tools="pan,wheel_zoom,box_zoom,reset,save",
            height=400
        )
        
        # Використовуємо лінійне кольорове картографування
        mapper = linear_cmap(
            field_name='order_count',
            palette=Viridis256,
            low=df['order_count'].min(),
            high=df['order_count'].max()
        )
        
        p.hbar(
            y='name',
            right='order_count',
            height=0.8,
            source=source,
            line_color='white',
            fill_color=mapper
        )
        
        p.x_range.start = 0
        
        hover = HoverTool(tooltips=[
            ("Клієнт", "@name"),
            ("Покупок", "@order_count")
        ])
        p.add_tools(hover)
        
        return p
    
    # 5. Постачальники
    def create_chart5_suppliers(self, min_deliveries=1):
        data = list(self.repo.get_suppliers_with_min_deliveries(min_deliveries))
        df = pd.DataFrame(data)
        
        if df.empty:
            return self._empty_chart()
        
        # Переконаємося, що назви унікальні
        unique_suppliers = []
        seen_suppliers = set()
        for name in df['name']:
            if name not in seen_suppliers:
                unique_suppliers.append(name)
                seen_suppliers.add(name)
        
        source = ColumnDataSource(df)
        
        p = figure(
            x_range=unique_suppliers,
            title=f'Постачальники ({min_deliveries}+ доставок)',
            toolbar_location="above",
            tools="pan,wheel_zoom,box_zoom,reset,save",
            height=400
        )
        
        # Використовуємо палітру правильної довжини
        palette_size = min(len(unique_suppliers), 10)
        if palette_size >= 3:
            palette = Category10[palette_size]
        else:
            palette = ['#1f77b4', '#ff7f0e', '#2ca02c'][:len(unique_suppliers)]
        
        p.vbar(
            x='name',
            top='delivery_count',
            width=0.7,
            source=source,
            line_color='white',
            fill_color=factor_cmap('name', palette=palette, factors=unique_suppliers)
        )
        
        p.y_range.start = 0
        p.xaxis.major_label_orientation = np.pi/4
        
        hover = HoverTool(tooltips=[
            ("Постачальник", "@name"),
            ("Доставок", "@delivery_count")
        ])
        p.add_tools(hover)
        
        return p
    
    # 6. Ціни по категоріях
    def create_chart6_category_prices(self):
        data = list(self.repo.get_category_price_stats())
        df = pd.DataFrame(data)
        
        if df.empty:
            return self._empty_chart()
        
        df = self._convert_decimals_to_float(df)
        
        # Переконаємося, що категорії унікальні
        unique_categories = []
        seen_categories = set()
        for cat in df['category']:
            if cat not in seen_categories:
                unique_categories.append(cat)
                seen_categories.add(cat)
        
        source = ColumnDataSource(df)
        
        p = figure(
            x_range=unique_categories,
            title='Ціни ліків по категоріях',
            toolbar_location="above",
            tools="pan,wheel_zoom,box_zoom,reset,save",
            height=400
        )
        
        # Використовуємо лінійне кольорове картографування
        mapper = linear_cmap(
            field_name='avg_price',
            palette=Viridis256,
            low=df['avg_price'].min(),
            high=df['avg_price'].max()
        )
        
        p.vbar(
            x='category',
            top='avg_price',
            width=0.7,
            source=source,
            line_color='black',
            fill_color=mapper
        )
        
        # Додаємо точки для мін/макс цін
        p.circle(
            x='category',
            y='min_price',
            source=source,
            size=6,
            color='red',
            legend_label='Мін. ціна'
        )
        
        p.circle(
            x='category',
            y='max_price',
            source=source,
            size=6,
            color='green',
            legend_label='Макс. ціна'
        )
        
        p.xaxis.major_label_orientation = np.pi/4
        
        hover = HoverTool(tooltips=[
            ("Категорія", "@category"),
            ("Середня", "@avg_price{0.00} грн"),
            ("Мін", "@min_price{0.00} грн"),
            ("Макс", "@max_price{0.00} грн"),
            ("Ліків", "@count")
        ])
        p.add_tools(hover)
        
        p.legend.location = "top_left"
        
        return p
    
    def _convert_decimals_to_float(self, df):
        """Конвертує всі Decimal стовпці у float"""
        for column in df.columns:
            if not df.empty and len(df[column]) > 0:
                sample = df[column].iloc[0]
                if isinstance(sample, Decimal):
                    df[column] = df[column].apply(float)
        return df
    
    def _empty_chart(self, message="Немає даних"):
        """Створює пустий графік з повідомленням"""
        p = figure(height=400)
        p.text(
            x=[0.5], y=[0.5],
            text=[message],
            text_align="center",
            text_baseline="middle",
            text_font_size="16px",
            text_color="gray"
        )
        p.xaxis.visible = False
        p.yaxis.visible = False
        p.grid.visible = False
        return p