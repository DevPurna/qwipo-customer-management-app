import React from "react";
import axios from "axios";

function AddressList({ addresses, onAddressDeleted, onAddressEditRequested }) {
  if (addresses.length === 0) {
    return <p className="text-gray-500">No addresses found.</p>;
  }

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this address?")) {
      axios
        .delete(`http://localhost:5000/api/addresses/${id}`)
        .then(() => {
          if (onAddressDeleted) onAddressDeleted(id);
        })
        .catch(() => alert("Failed to delete address"));
    }
  };

  return (
    <ul className="space-y-3">
      {addresses.map((addr) => (
        <li
          key={addr.id}
          className="flex justify-between items-center p-3 border rounded shadow-sm hover:shadow-md"
        >
          <div>
            {addr.address_details}, {addr.city}, {addr.state} - {addr.pin_code}
          </div>
          <div className="space-x-2">
            <button
              onClick={() => onAddressEditRequested(addr)}
              className="px-3 py-1 bg-yellow-400 text-white rounded hover:bg-yellow-500"
            >
              Edit
            </button>
            <button
              onClick={() => handleDelete(addr.id)}
              className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default AddressList;
