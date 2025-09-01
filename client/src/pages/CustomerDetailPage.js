import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import AddressList from "../components/AddressList";
import AddressForm from "../components/AddressForm";

function CustomerDetailPage() {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [error, setError] = useState("");
  const [editingAddress, setEditingAddress] = useState(null);

  const fetchCustomer = () => {
    axios
      .get(`http://localhost:5000/api/customers/${id}`)
      .then((res) => setCustomer(res.data.data))
      .catch(() => setError("Failed to load customer"));
  };

  const fetchAddresses = () => {
    axios
      .get(`http://localhost:5000/api/customers/${id}/addresses`)
      .then((res) => setAddresses(res.data.data))
      .catch(() => setError("Failed to load addresses"));
  };

  useEffect(() => {
    fetchCustomer();
    fetchAddresses();
  }, [id]);

  const handleAddressAdded = (newAddress) => {
    setAddresses((prev) => [...prev, newAddress]);
  };

  const handleAddressDeleted = (deletedId) => {
    setAddresses((prev) => prev.filter((addr) => addr.id !== deletedId));
  };

  const handleAddressEditRequested = (address) => {
    setEditingAddress(address);
  };

  const handleAddressEditSuccess = () => {
    fetchAddresses();
    setEditingAddress(null);
  };

  if (error) return <p className="text-red-600">{error}</p>;
  if (!customer) return <p>Loading customer...</p>;

  return (
    <div className="max-w-3xl mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">Customer Details</h1>
      <p className="mb-2">
        <strong>Name:</strong> {customer.first_name} {customer.last_name}
      </p>
      <p className="mb-6">
        <strong>Phone:</strong> {customer.phone_number}
      </p>

      <h2 className="text-2xl font-semibold mb-3">Addresses</h2>
      <AddressList
        addresses={addresses}
        onAddressDeleted={handleAddressDeleted}
        onAddressEditRequested={handleAddressEditRequested}
      />

      <h3 className="text-xl font-semibold mt-6 mb-3">
        {editingAddress ? "Edit Address" : "Add New Address"}
      </h3>
      <AddressForm
        customerId={id}
        onSuccess={
          editingAddress ? handleAddressEditSuccess : handleAddressAdded
        }
        initialData={editingAddress}
        onCancel={() => setEditingAddress(null)}
      />

      <p className="mt-6">
        <Link to="/" className="text-blue-600 hover:underline">
          Back to Customer List
        </Link>
      </p>
    </div>
  );
}

export default CustomerDetailPage;
