import React, { useState } from 'react';
import MovieList from '../components/movies/MovieList';
import MovieFilters from '../components/movies/MovieFilters';
import { FaFilter, FaSort } from 'react-icons/fa';

const MoviesPage = () => {
  const [filters, setFilters] = useState({});
  const [showFilters, setShowFilters] = useState(false);

  const handleFilterChange = (newFilters) => {
    setFilters({ ...filters, ...newFilters });
  };

  const clearFilters = () => {
    setFilters({});
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gray-800 py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold mb-2">All Movies</h1>
          <p className="text-gray-400">Browse our complete movie collection</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-1/4">
            <div className="sticky top-4">
              <div className="flex items-center justify-between mb-4 lg:hidden">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center px-4 py-2 bg-gray-700 rounded-lg"
                >
                  <FaFilter className="mr-2" />
                  {showFilters ? 'Hide Filters' : 'Show Filters'}
                </button>
              </div>
              
              <div className={`${showFilters ? 'block' : 'hidden'} lg:block`}>
                <MovieFilters 
                  onFilterChange={handleFilterChange}
                  currentFilters={filters}
                />
                <button
                  onClick={clearFilters}
                  className="w-full mt-4 py-2 border border-gray-600 rounded-lg hover:bg-gray-800"
                >
                  Clear All Filters
                </button>
              </div>
            </div>
          </div>

          {/* Movie List */}
          <div className="lg:w-3/4">
            <div className="mb-6 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold">
                  Showing {filters.genre ? filters.genre : 'All'} Movies
                </h2>
                <p className="text-gray-400 text-sm">
                  {Object.keys(filters).length > 0 
                    ? 'Filtered results' 
                    : 'All available movies'}
                </p>
              </div>

              
              <div className="flex items-center space-x-4">
                <select className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg">
                  <option>Sort by: Release Date</option>
                  <option>Sort by: Rating</option>
                  <option>Sort by: Title</option>
                </select>
              </div>
            </div>

            <MovieList filters={filters} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MoviesPage;