import React, { useState, useEffect } from "react";
import axios from "axios";

function AddressForm({ customerId, onSuccess, initialData = null, onCancel }) {
  const [addressDetails, setAddressDetails] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setAddressDetails(initialData.address_details);
      setCity(initialData.city);
      setState(initialData.state);
      setPinCode(initialData.pin_code);
    } else {
      setAddressDetails("");
      setCity("");
      setState("");
      setPinCode("");
    }
  }, [initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!addressDetails || !city || !state || !pinCode) {
      setError("All fields are required.");
      return;
    }

    try {
      if (initialData) {
        // Update address
        await axios.put(
          `http://localhost:5000/api/addresses/${initialData.id}`,
          {
            address_details: addressDetails,
            city,
            state,
            pin_code: pinCode,
          }
        );
        if (onSuccess) onSuccess();
      } else {
        // Add new address
        const response = await axios.post(
          `http://localhost:5000/api/customers/${customerId}/addresses`,
          {
            address_details: addressDetails,
            city,
            state,
            pin_code: pinCode,
          }
        );
        if (onSuccess) onSuccess(response.data.data);

        // Clear fields
        setAddressDetails("");
        setCity("");
        setState("");
        setPinCode("");
      }
      setError("");
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
      } else {
        setError("Failed to submit form.");
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 rounded-2xl shadow-md max-w-md mx-auto space-y-4"
    >
      <h2 className="text-xl font-semibold text-gray-800 mb-2">
        {initialData ? "Edit Address" : "Add New Address"}
      </h2>

      {error && (
        <p className="text-red-600 text-sm bg-red-50 p-2 rounded-md">{error}</p>
      )}

      {/* Address */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Address Details
        </label>
        <input
          type="text"
          value={addressDetails}
          onChange={(e) => setAddressDetails(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
          placeholder="Enter address"
        />
      </div>

      {/* City */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          City
        </label>
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
          placeholder="Enter city"
        />
      </div>

      {/* State */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          State
        </label>
        <input
          type="text"
          value={state}
          onChange={(e) => setState(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
          placeholder="Enter state"
        />
      </div>

      {/* Pin Code */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Pin Code
        </label>
        <input
          type="text"
          value={pinCode}
          onChange={(e) => setPinCode(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
          placeholder="Enter pin code"
        />
      </div>

      {/* Buttons */}
      <div className="flex space-x-3 pt-2">
        <button
          type="submit"
          className="flex-1 bg-blue-600 text-white py-2 px-5 rounded-md shadow hover:bg-blue-700 transition"
        >
          {initialData ? "Update Address" : "Add Address"}
        </button>
        {initialData && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-400 text-white py-2 px-5 rounded-md shadow hover:bg-gray-500 transition"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default AddressForm;
