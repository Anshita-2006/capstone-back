import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Search,
  Heart,
  ShoppingCart,
  Package,
  ShieldCheck,
  User,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cart, wishlist } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const query = searchTerm.trim();
    navigate(query ? `/shop?search=${encodeURIComponent(query)}` : '/shop');
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-stone-200/80 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <span className="font-display font-extrabold text-lg tracking-tight text-stone-900">
              Cart<span className="text-indigo-600">Aura</span>
            </span>
          </div>
        </Link>

        {/* Desktop Search */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search headphones, keyboards, backpacks..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-stone-100 border border-transparent focus:bg-white focus:border-indigo-400 focus:outline-none text-sm transition"
          />
        </form>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-2">
          <Link
            to="/shop"
            className="px-3 py-2 rounded-lg text-sm font-medium text-stone-700 hover:text-indigo-600 hover:bg-stone-100 transition"
          >
            Shop
          </Link>

          {isAuthenticated && (
            <Link
              to="/orders"
              className="px-3 py-2 rounded-lg text-sm font-medium text-stone-700 hover:text-indigo-600 hover:bg-stone-100 transition flex items-center gap-1.5"
            >
              <Package className="w-4 h-4" /> Orders
            </Link>
          )}

          {isAdmin && (
            <Link
              to="/admin"
              className="px-3 py-2 rounded-lg text-sm font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" /> Admin
            </Link>
          )}

          <Link
            to="/wishlist"
            className="relative p-2.5 rounded-xl text-stone-700 hover:bg-stone-100 transition"
            aria-label="Wishlist"
          >
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            className="relative p-2.5 rounded-xl text-stone-700 hover:bg-stone-100 transition"
            aria-label="Shopping Cart"
          >
            <ShoppingCart className="w-5 h-5" />
            {cart.itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                {cart.itemCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-1.5 pl-2 border-l border-stone-200">
              <Link
                to="/profile"
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-stone-100 transition"
              >
                <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-stone-800 max-w-[100px] truncate">
                  {user.name.split(' ')[0]}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                title="Logout"
                className="p-2 rounded-xl text-stone-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 pl-2 border-l border-stone-200">
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-xl text-sm font-semibold text-stone-700 hover:bg-stone-100 transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-stone-900 hover:bg-indigo-600 text-white transition"
              >
                Sign Up
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile icons */}
        <div className="flex md:hidden items-center gap-2">
          <Link to="/cart" className="relative p-2 text-stone-700">
            <ShoppingCart className="w-5 h-5" />
            {cart.itemCount > 0 && (
              <span className="absolute top-0 right-0 w-4 h-4 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                {cart.itemCount}
              </span>
            )}
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-xl text-stone-700 hover:bg-stone-100"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 py-4 space-y-3">
          <form onSubmit={handleSearch} className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-stone-100 text-sm"
            />
          </form>
          <div className="grid grid-cols-2 gap-2 text-sm font-medium">
            <Link
              to="/shop"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-xl bg-stone-50 text-stone-800"
            >
              Shop Catalog
            </Link>
            <Link
              to="/wishlist"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-xl bg-stone-50 text-stone-800"
            >
              Wishlist ({wishlist.length})
            </Link>
            {isAuthenticated && (
              <>
                <Link
                  to="/orders"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-xl bg-stone-50 text-stone-800"
                >
                  My Orders
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-xl bg-stone-50 text-stone-800 flex items-center gap-1.5"
                >
                  <User className="w-4 h-4" /> Profile
                </Link>
              </>
            )}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="col-span-2 px-3 py-2 rounded-xl bg-indigo-50 text-indigo-700 font-semibold"
              >
                Admin Console
              </Link>
            )}
          </div>
          {isAuthenticated ? (
            <button
              onClick={handleLogout}
              className="w-full py-2.5 rounded-xl bg-rose-50 text-rose-700 font-semibold text-sm"
            >
              Logout ({user.name})
            </button>
          ) : (
            <div className="flex gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl border border-stone-200 text-sm font-semibold"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
