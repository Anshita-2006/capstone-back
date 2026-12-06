import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-stone-950 text-stone-300 mt-16 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-2.5 text-white">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-lg">CartAura</span>
          </div>
          <p className="text-sm text-stone-400 max-w-md leading-relaxed">
            Full Stack MERN E-Commerce & Order Management System built with React, Node.js,
            Express, and MongoDB. Featuring role-based access, persistent carts, promo codes,
            verified product reviews, live order tracking, and an admin analytics console.
          </p>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Quick Links</h4>
          <ul className="space-y-2 text-sm text-stone-400">
            <li><Link to="/shop" className="hover:text-white transition">Browse Store</Link></li>
            <li><Link to="/cart" className="hover:text-white transition">Shopping Cart</Link></li>
            <li><Link to="/wishlist" className="hover:text-white transition">Wishlist</Link></li>
            <li><Link to="/orders" className="hover:text-white transition">Track Orders</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Demo Credentials</h4>
          <div className="text-xs text-stone-400 space-y-1.5 bg-stone-900 p-3 rounded-xl border border-stone-800">
            <p><span className="text-stone-200 font-semibold">Admin:</span> admin@cartaura.com / Admin@123</p>
            <p><span className="text-stone-200 font-semibold">Customer:</span> customer@cartaura.com / Customer@123</p>
            <p><span className="text-indigo-400 font-semibold">Promo:</span> WELCOME15 or FLAT500</p>
          </div>
        </div>
      </div>

      <div className="border-t border-stone-800/80 py-4 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} CartAura — MERN Stack Capstone Project
      </div>
    </footer>
  );
}
