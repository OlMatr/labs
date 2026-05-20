from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MedicineViewSet, CustomerViewSet, PharmacistViewSet, report
from .analytics_views import TopSellingMedicinesAPI, SalesByCategoryAPI, MonthlySalesAPI, ActiveCustomersAPI, SuppliersAnalysisAPI, CategoryPriceStatsAPI
from .bokeh_views import BokehDashboardView
from .dashboard_views import PlotlyDashboardView, ChartAPIView
from .bokeh_views import BokehDashboardView

router = DefaultRouter()
router.register(r'medicines', MedicineViewSet)
router.register(r'customers', CustomerViewSet)
router.register(r'pharmacists', PharmacistViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('report/', report, name='report'),
    
   
    path('analytics/top-selling-medicines/', TopSellingMedicinesAPI.as_view()),
    path('analytics/sales-by-category/', SalesByCategoryAPI.as_view()),
    path('analytics/monthly-sales/', MonthlySalesAPI.as_view()),
    path('analytics/active-customers/', ActiveCustomersAPI.as_view()),
    path('analytics/suppliers-analysis/', SuppliersAnalysisAPI.as_view()),
    path('analytics/category-price-stats/', CategoryPriceStatsAPI.as_view()),
    
    path('dashboard/plotly/', PlotlyDashboardView.as_view(), name='plotly_dashboard'),
    path('dashboard/chart/<str:chart_id>/', ChartAPIView.as_view(), name='chart_api'),
    path('dashboard/bokeh/', BokehDashboardView.as_view(), name='bokeh_dashboard'),
]