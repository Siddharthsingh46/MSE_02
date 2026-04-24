import React, { useMemo, useState } from 'react';
import Header from './components/Header';
import Filters from './components/Filters';
import ProductCard from './components/ProductCard';
import Cart from './components/Cart';
import productsData from './data/products.json';
import './App.css';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState({ min: 0, max: Infinity });
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('default');
  const [cartItems, setCartItems] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    let list = productsData.filter((product) => {
      const normalizedQuery = searchQuery.toLowerCase();
      const matchSearch =
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.description.toLowerCase().includes(normalizedQuery) ||
        product.category.toLowerCase().includes(normalizedQuery);
      const matchPrice =
        product.price >= priceRange.min && product.price <= priceRange.max;
      const matchCategory = category === 'All' || product.category === category;

      return matchSearch && matchPrice && matchCategory;
    });

    switch (sortBy) {
      case 'price-asc':
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list = [...list].sort((a, b) => b.rating - a.rating);
        break;
      case 'name':
        list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }

    return list;
  }, [searchQuery, priceRange, category, sortBy]);

  function addToCart(product) {
    setCartItems((previousItems) => {
      const existingItem = previousItems.find((item) => item.id === product.id);

      if (existingItem) {
        return previousItems.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }

      return [...previousItems, { ...product, qty: 1 }];
    });

    setCartOpen(true);
  }

  function removeFromCart(id) {
    setCartItems((previousItems) => previousItems.filter((item) => item.id !== id));
  }

  function updateQty(id, qty) {
    if (qty < 1) {
      return;
    }

    setCartItems((previousItems) =>
      previousItems.map((item) => (item.id === id ? { ...item, qty } : item))
    );
  }

  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const cartItemIds = new Set(cartItems.map((item) => item.id));

  return (
    <div className="app">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cartCount}
        onCartToggle={() => setCartOpen((open) => !open)}
      />

      <div className="main-layout">
        <Filters
          priceRange={priceRange}
          onPriceChange={setPriceRange}
          category={category}
          onCategoryChange={setCategory}
          sortBy={sortBy}
          onSortChange={setSortBy}
          totalResults={filteredProducts.length}
        />

        <main className="product-area">
          {filteredProducts.length === 0 ? (
            <div className="no-results">
              <span className="no-results-icon" aria-hidden="true">
                &#128269;
              </span>
              <h3>No products found</h3>
              <p>Try adjusting your search or filters.</p>
            </div>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={addToCart}
                  inCart={cartItemIds.has(product.id)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {cartOpen && (
        <Cart
          items={cartItems}
          onRemove={removeFromCart}
          onClose={() => setCartOpen(false)}
          onUpdateQty={updateQty}
        />
      )}
    </div>
  );
}