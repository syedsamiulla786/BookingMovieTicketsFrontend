import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';

const ReportsPage = () => {
    const [revenueData, setRevenueData] = useState([]);
    const [dateRange, setDateRange] = useState({
        startDate: '',
        endDate: ''
    });
    
    useEffect(() => {
        fetchRevenueReport();
    }, []);
    
    const fetchRevenueReport = async () => {
        const data = await adminAPI.getRevenueReport(
            dateRange.startDate, 
            dateRange.endDate
        );
        setRevenueData(data);
    };
    
    const fetchMovieAnalytics = async () => {
        const data = await adminAPI.getMovieAnalytics();
        // Process data for charts
    };
    
    return (
        <div>
            <h1>Reports & Analytics</h1>
            
            {/* Date Range Filter */}
            <div>
                <input 
                    type="date" 
                    value={dateRange.startDate}
                    onChange={(e) => setDateRange({...dateRange, startDate: e.target.value})}
                />
                <input 
                    type="date" 
                    value={dateRange.endDate}
                    onChange={(e) => setDateRange({...dateRange, endDate: e.target.value})}
                />
                <button onClick={fetchRevenueReport}>Apply Filter</button>
            </div>
            
            {/* Revenue Chart */}
            <div className="chart-container">
                <h3>Revenue Overview</h3>
                {/* Implement chart here */}
            </div>
            
            {/* Movie Analytics */}
            <div className="stats-grid">
                <div className="stat-card">
                    <h4>Total Movies</h4>
                    <p>{revenueData.totalMovies}</p>
                </div>
                <div className="stat-card">
                    <h4>Active Movies</h4>
                    <p>{revenueData.activeMovies}</p>
                </div>
            </div>
        </div>
    );
};
export default ReportsPage;