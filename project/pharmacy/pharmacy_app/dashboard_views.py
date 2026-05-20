from django.shortcuts import render
from django.http import JsonResponse
from django.views import View
import json
from .dashboard_plotly import SimplePharmacyDashboard

class PlotlyDashboardView(View):
    """Простий дашборд Plotly"""
    
    def get(self, request):
        return render(request, 'dashboard/plotly_dashboard.html', {
            'title': 'Дашборд аптеки (Plotly)'
        })

class ChartAPIView(View):
    """API для отримання графіків Plotly"""
    
    def get(self, request, chart_id):
        dashboard = SimplePharmacyDashboard()
        
        # Параметри
        limit = int(request.GET.get('limit', 10))
        year = request.GET.get('year')
        min_orders = int(request.GET.get('min_orders', 1))
        min_deliveries = int(request.GET.get('min_deliveries', 1))
        
        try:
            if chart_id == 'chart1':
                fig = dashboard.create_chart1_top_medicines(limit)
            elif chart_id == 'chart2':
                fig = dashboard.create_chart2_category_sales()
            elif chart_id == 'chart3':
                fig = dashboard.create_chart3_monthly_sales(year)
            elif chart_id == 'chart4':
                fig = dashboard.create_chart4_active_customers(min_orders)
            elif chart_id == 'chart5':
                fig = dashboard.create_chart5_suppliers(min_deliveries)
            elif chart_id == 'chart6':
                fig = dashboard.create_chart6_category_prices()
            else:
                return JsonResponse({'error': 'Невідомий графік'}, status=400)
            
            return JsonResponse({
                'success': True,
                'chart_id': chart_id,
                'graph_json': fig.to_json()
            })
            
        except Exception as e:
            return JsonResponse({
                'success': False,
                'error': str(e)
            }, status=500)