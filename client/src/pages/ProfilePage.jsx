import { useState } from 'react';
import { MapPin, Plus, Trash2, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import axiosClient from '../api/axiosClient';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { showToast } = useStore();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });
  const [addingAddr, setAddingAddr] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await axiosClient.put('/auth/profile', { name, phone });
      updateUser(data.user);
      showToast('Profile updated!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setAddingAddr(true);
    try {
      const { data } = await axiosClient.post('/auth/addresses', newAddr);
      updateUser({ ...user, addresses: data.addresses });
      setNewAddr({
        label: 'Work',
        fullName: user?.name || '',
        phone: user?.phone || '',
        street: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'India',
      });
      showToast('Address added!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setAddingAddr(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      const { data } = await axiosClient.delete(`/auth/addresses/${addressId}`);
      updateUser({ ...user, addresses: data.addresses });
      showToast('Address removed.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-stone-900">Account Settings</h1>
        <p className="text-sm text-stone-500 mt-1">
          Signed in as <span className="font-semibold text-stone-700">{user?.email}</span> ({user?.role})
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Profile Details */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-5 bg-white rounded-2xl border border-stone-200/80 p-6 space-y-4 h-fit"
        >
          <h2 className="font-display font-bold text-lg text-stone-900">Personal Info</h2>
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">Full Name</label>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-indigo-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        {/* Address Book */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-stone-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-indigo-600" /> Saved Shipping Addresses
            </h2>

            {user?.addresses?.length ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {user.addresses.map((addr) => (
                  <div
                    key={addr._id}
                    className="p-4 rounded-xl border border-stone-200 bg-stone-50 flex justify-between gap-2"
                  >
                    <div className="text-xs space-y-1">
                      <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 font-bold uppercase">
                        {addr.label}
                      </span>
                      <p className="font-semibold text-sm text-stone-900">{addr.fullName}</p>
                      <p className="text-stone-600">{addr.street}</p>
                      <p className="text-stone-600">
                        {addr.city}, {addr.state} - {addr.postalCode}
                      </p>
                      <p className="text-stone-500">Phone: {addr.phone}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteAddress(addr._id)}
                      className="text-stone-400 hover:text-rose-600 self-start p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-stone-500">No saved addresses yet.</p>
            )}
          </div>

          <form
            onSubmit={handleAddAddress}
            className="bg-white rounded-2xl border border-stone-200/80 p-6 space-y-4"
          >
            <h3 className="font-display font-bold text-base text-stone-900 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-indigo-600" /> Add New Address
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                placeholder="Label (Home / Office)"
                value={newAddr.label}
                onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Recipient Full Name"
                value={newAddr.fullName}
                onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Phone Number"
                value={newAddr.phone}
                onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Postal Code"
                value={newAddr.postalCode}
                onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })}
                className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Street Address"
                value={newAddr.street}
                onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                className="sm:col-span-2 rounded-xl border border-stone-200 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="City"
                value={newAddr.city}
                onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="State"
                value={newAddr.state}
                onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={addingAddr}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition cursor-pointer"
            >
              {addingAddr ? 'Adding...' : 'Save Address'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
