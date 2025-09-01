import React, { useState, useEffect } from "react";
import axios from "axios";
import CustomerForm from "../components/CustomerForm";
import { Link } from "react-router-dom";

function CustomerListPage() {
  const [customers, setCustomers] = useState([]);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 5;

  const fetchCustomers = () => {
    axios
      .get("http://localhost:5000/api/customers", {
        params: { search, page, limit },
      })
      .then((response) => {
        setCustomers(response.data.data);
        setTotalPages(response.data.pagination.totalPages);
      })
      .catch((error) => {
        console.error("Error fetching customers:", error);
      });
  };

  useEffect(() => {
    fetchCustomers();
  }, [search, page]);

  const handleCustomerCreated = (newCustomer) => {
    setPage(1);
    setSearch("");
    fetchCustomers();
  };

  const handleEditClick = (customer) => {
    setEditingCustomer(customer);
  };

  const handleDeleteClick = (id) => {
    if (window.confirm("Are you sure you want to delete this customer?")) {
      axios
        .delete(`http://localhost:5000/api/customers/${id}`)
        .then(() => {
          fetchCustomers();
          if (editingCustomer && editingCustomer.id === id) {
            setEditingCustomer(null);
          }
        })
        .catch(() => alert("Failed to delete customer"));
    }
  };

  const handleEditSuccess = () => {
    fetchCustomers();
    setEditingCustomer(null);
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handlePrevPage = () => {
    if (page > 1) setPage(page - 1);
  };

  const handleNextPage = () => {
    if (page < totalPages) setPage(page + 1);
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4 text-center">Customer List</h1>

      <input
        type="text"
        placeholder="Search by name or phone"
        value={search}
        onChange={handleSearchChange}
        className="w-full p-2 border border-gray-300 rounded mb-4"
      />

      <div className="mb-6">
        {editingCustomer ? (
          <CustomerForm
            initialData={editingCustomer}
            onSubmitSuccess={handleEditSuccess}
          />
        ) : (
          <CustomerForm onSubmitSuccess={handleCustomerCreated} />
        )}
      </div>

      {customers.length === 0 ? (
        <p className="text-center text-gray-500">No customers found.</p>
      ) : (
        <>
          <ul className="space-y-3">
            {customers.map((c) => (
              <li
                key={c.id}
                className="flex justify-between items-center p-3 border rounded shadow-sm hover:shadow-md"
              >
                <div>
                  <Link
                    to={`/customers/${c.id}`}
                    className="text-blue-600 hover:underline font-semibold"
                  >
                    {c.first_name} {c.last_name}
                  </Link>
                  <p className="text-gray-600">{c.phone_number}</p>
                </div>
                <div className="space-x-2">
                  <button
                    onClick={() => handleEditClick(c)}
                    className="px-3 py-1 bg-yellow-400 text-white rounded hover:bg-yellow-500"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteClick(c.id)}
                    className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex justify-center items-center mt-6 space-x-4">
            <button
              onClick={handlePrevPage}
              disabled={page === 1}
              className="px-4 py-2 bg-gray-300 rounded disabled:opacity-50"
            >
              Prev
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              onClick={handleNextPage}
              disabled={page === totalPages}
              className="px-4 py-2 bg-gray-300 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default CustomerListPage;
