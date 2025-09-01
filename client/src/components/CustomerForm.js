import React, { useState, useEffect } from "react";
import axios from "axios";

function CustomerForm({ initialData = null, onSubmitSuccess }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setFirstName(initialData.first_name);
      setLastName(initialData.last_name);
      setPhoneNumber(initialData.phone_number);
    }
  }, [initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!firstName || !lastName || !phoneNumber) {
      setError("All fields are required.");
      return;
    }

    try {
      if (initialData) {
        await axios.put(
          `http://localhost:5000/api/customers/${initialData.id}`,
          {
            first_name: firstName,
            last_name: lastName,
            phone_number: phoneNumber,
          }
        );
        if (onSubmitSuccess) onSubmitSuccess();
      } else {
        const response = await axios.post(
          "http://localhost:5000/api/customers",
          {
            first_name: firstName,
            last_name: lastName,
            phone_number: phoneNumber,
          }
        );
        if (onSubmitSuccess) onSubmitSuccess(response.data.data);
        setFirstName("");
        setLastName("");
        setPhoneNumber("");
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
      className="bg-white p-4 rounded shadow max-w-md mx-auto"
    >
      <h2 className="text-xl font-semibold mb-4">
        {initialData ? "Edit Customer" : "Add New Customer"}
      </h2>
      {error && <p className="text-red-600 mb-3">{error}</p>}
      <div className="mb-3">
        <label className="block mb-1 font-medium">First Name:</label>
        <input
          type="text"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded"
        />
      </div>
      <div className="mb-3">
        <label className="block mb-1 font-medium">Last Name:</label>
        <input
          type="text"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded"
        />
      </div>
      <div className="mb-3">
        <label className="block mb-1 font-medium">Phone Number:</label>
        <input
          type="text"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded"
        />
      </div>
      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
      >
        {initialData ? "Update Customer" : "Create Customer"}
      </button>
    </form>
  );
}

export default CustomerForm;
