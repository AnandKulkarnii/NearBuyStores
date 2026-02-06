import React, { useState, useEffect } from 'react';
import { Gift, Calendar, Store, Percent } from 'lucide-react';
import axios from 'axios';

const CouponsList = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3000/api/coupons', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setCoupons(response.data);
      } catch (err) {
        setError('Failed to fetch coupons');
      } finally {
        setLoading(false);
      }
    };

    fetchCoupons();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-40">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-500 text-center p-4">
        {error}
      </div>
    );
  }

  if (coupons.length === 0) {
    return (
      <div className="text-center py-8">
        <Gift className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">No coupons available yet</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {coupons.map((coupon) => (
        <div key={coupon.id} className="bg-white rounded-lg shadow-md p-6 relative overflow-hidden">
          {/* Decorative background pattern */}
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-purple-100 rounded-full opacity-50"></div>
          
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Gift className="w-6 h-6 text-purple-500" />
                <h3 className="text-lg font-semibold">Coupon Code</h3>
              </div>
              <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
                {coupon.code}
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center text-gray-600">
                <Store className="w-5 h-5 mr-2" />
                <span>{coupon.retailer.email}</span>
              </div>

              <div className="flex items-center text-gray-600">
                <Percent className="w-5 h-5 mr-2" />
                <span>{coupon.discount}% off</span>
              </div>

              <div className="flex items-center text-gray-600">
                <Calendar className="w-5 h-5 mr-2" />
                <span>Expires: {new Date(coupon.expiresAt).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t">
              <p className="text-sm text-gray-500">
                Valid for the post: {coupon.post.description.substring(0, 50)}...
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CouponsList;