import React, { useState, useEffect, useMemo, useCallback } from 'react';

// Lucide React icons for UI elements
import { Plus, Search, ChevronLeft, ChevronRight, Edit, Trash2, X, SortAsc, SortDesc } from 'lucide-react';

// Define the interface for a Worklink entry, matching the backend model
interface Worklink {
    id: string;
    worklink: string;
    url: string;
    createdAt: string;
    modifiedAt: string;
    owner: string;
}

// Utility function to format dates
const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString(); // Adjust as needed for specific format
};

// Main App Component
const App: React.FC = () => {
    // API and data states
    const [worklinks, setWorklinks] = useState<Worklink[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    // Redirection state
    const [isRedirecting, setIsRedirecting] = useState<boolean>(true);

    // A simulated user ID (in a real app, this would come from an authentication system)
    const currentUserId = "mdrasedul.hauque";

    // Pagination states
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [itemsPerPage] = useState<number>(10);

    // Search and Sort states
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [sortColumn, setSortColumn] = useState<keyof Worklink>('modifiedAt');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

    // Modal for Create/Edit
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingWorklink, setEditingWorklink] = useState<Worklink | null>(null);

    // Confirmation Modal for Delete
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState<boolean>(false);
    const [worklinkToDelete, setWorklinkToDelete] = useState<Worklink | null>(null);

    // Base URL for the API
    const API_URL = "http://localhost:8081/api/worklinks";

    // Redirection logic on initial load
    useEffect(() => {
        const path = window.location.pathname.substring(1); // Remove leading slash
        if (path) {
            const redirectWorklink = async () => {
                try {
                    const response = await fetch(`${API_URL}/${path}/url`);
                    if (response.ok) {
                        // Correctly parse the JSON response to get the URL
                        const data = await response.json();
                        if (data.url) {
                            window.location.href = data.url;
                        } else {
                            setIsRedirecting(false);
                            console.error("URL not found in response.");
                        }
                    } else {
                        // If worklink is invalid or not found, show the main app
                        setIsRedirecting(false);
                    }
                } catch (e) {
                    console.error("Failed to redirect:", e);
                    setIsRedirecting(false);
                }
            };
            redirectWorklink();
        } else {
            // No path, show the main app
            setIsRedirecting(false);
        }
    }, []);

    // Function to fetch all worklinks from the backend
    const fetchWorklinks = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(API_URL);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data: Worklink[] = await response.json();
            setWorklinks(data);
        } catch (e) {
            console.error("Failed to fetch worklinks:", e);
            setError("Failed to load data. Please check the backend connection.");
        } finally {
            setLoading(false);
        }
    }, []);

    // Fetch data on initial component load
    useEffect(() => {
        if (!isRedirecting) {
            fetchWorklinks();
        }
    }, [isRedirecting, fetchWorklinks]);

    // Filtered and Sorted URLs (Memoized for performance)
    const filteredAndSortedWorklinks = useMemo(() => {
        let filtered = worklinks.filter(link =>
            link.worklink.toLowerCase().includes(searchTerm.toLowerCase()) ||
            link.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
            link.owner.toLowerCase().includes(searchTerm.toLowerCase())
        );

        filtered.sort((a, b) => {
            const aValue = a[sortColumn];
            const bValue = b[sortColumn];

            if (sortColumn === 'createdAt' || sortColumn === 'modifiedAt') {
                const dateA = new Date(aValue as string).getTime();
                const dateB = new Date(bValue as string).getTime();
                return sortDirection === 'asc' ? dateA - dateB : dateB - dateA;
            } else if (typeof aValue === 'string' && typeof bValue === 'string') {
                return sortDirection === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
            }
            return 0;
        });

        return filtered;
    }, [worklinks, searchTerm, sortColumn, sortDirection]);

    // Pagination Logic
    const totalPages = Math.ceil(filteredAndSortedWorklinks.length / itemsPerPage);
    const paginatedWorklinks = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        return filteredAndSortedWorklinks.slice(startIndex, endIndex);
    }, [filteredAndSortedWorklinks, currentPage, itemsPerPage]);

    // Handle page change
    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    // Handle sort click
    const handleSort = (column: keyof Worklink) => {
        if (sortColumn === column) {
            setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortColumn(column);
            setSortDirection('asc');
        }
    };

    // Open Create/Edit Modal
    const openModal = (link: Worklink | null = null) => {
        setEditingWorklink(link);
        setIsModalOpen(true);
    };

    // Close Create/Edit Modal
    const closeModal = () => {
        setIsModalOpen(false);
        setEditingWorklink(null);
    };

    // Handle form submission (Create/Update)
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const worklink = formData.get('worklink') as string;
        const url = formData.get('url') as string;

        if (!worklink || !url) {
            setError("Worklink and URL are required.");
            return;
        }

        setLoading(true);
        setError(null);

        const method = editingWorklink ? 'PUT' : 'POST';
        const endpoint = editingWorklink ? `${API_URL}/${editingWorklink.worklink}` : API_URL;

        try {
            const response = await fetch(endpoint, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    worklink,
                    url,
                    owner: currentUserId,
                }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            closeModal();
            await fetchWorklinks(); // Re-fetch data to update the table
        } catch (e) {
            console.error("Failed to submit worklink:", e);
            setError("Failed to save data. Please check the backend connection and data.");
        } finally {
            setLoading(false);
        }
    };

    // Open Delete Confirmation Modal
    const openConfirmModal = (link: Worklink) => {
        setWorklinkToDelete(link);
        setIsConfirmModalOpen(true);
    };

    // Close Delete Confirmation Modal
    const closeConfirmModal = () => {
        setIsConfirmModalOpen(false);
        setWorklinkToDelete(null);
    };

    // Handle Delete
    const handleDelete = async () => {
        if (!worklinkToDelete) {
            setError("No worklink selected for deletion.");
            return;
        }

        if (worklinkToDelete.owner !== currentUserId) {
            setError("You are not the owner of this entry and cannot delete it.");
            closeConfirmModal();
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await fetch(`${API_URL}/${worklinkToDelete.worklink}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            closeConfirmModal();
            await fetchWorklinks(); // Re-fetch data
        } catch (e) {
            console.error("Failed to delete worklink:", e);
            setError("Failed to delete data. Please check the backend connection.");
        } finally {
            setLoading(false);
        }
    };

    // Conditional rendering based on redirection state
    if (isRedirecting) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="flex flex-col items-center space-y-4">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500 border-solid"></div>
                    <p className="text-xl font-semibold text-gray-700">Redirecting...</p>
                </div>
            </div>
        );
    }

    // Render the main application
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-100 to-white flex flex-col items-center p-4 font-inter">
            {/* Header */}
            <header className="w-full max-w-6xl bg-white shadow-lg rounded-xl p-6 mb-8 flex flex-col md:flex-row justify-between items-center">
                <h1 className="text-4xl font-extrabold text-blue-800 mb-4 md:mb-0">Worklink Manager</h1>
                <div className="flex items-center space-x-4">
                    <span className="text-blue-600 text-sm font-medium">User ID: {currentUserId}</span>
                    <button
                        onClick={() => openModal()}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-full shadow-lg transition duration-300 ease-in-out transform hover:scale-105 flex items-center space-x-2"
                    >
                        <Plus size={20} />
                        <span>Create New</span>
                    </button>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="w-full max-w-6xl bg-white shadow-lg rounded-xl p-6">
                {/* Search Bar and Status */}
                <div className="mb-6 flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-4 md:justify-end">
                    {loading && (
                        <div className="flex items-center space-x-2 text-blue-600 md:order-1">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                            <span>Processing...</span>
                        </div>
                    )}
                    {error && <div className="text-red-600 font-medium text-center w-full md:w-auto md:order-2">{error}</div>}
                    <div className="relative w-full md:w-1/2 md:ml-auto">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search by worklink, URL, or owner..."
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="w-full pl-10 pr-4 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200"
                        />
                    </div>
                </div>

                {/* Worklink Table */}
                <div className="overflow-x-auto rounded-lg border border-blue-200">
                    <table className="min-w-full divide-y divide-blue-200">
                        <thead className="bg-blue-50">
                        <tr>
                            {['worklink', 'url', 'createdAt', 'modifiedAt', 'owner'].map((column) => (
                                <th
                                    key={column}
                                    className="px-6 py-3 text-left text-xs font-medium text-blue-700 uppercase tracking-wider cursor-pointer"
                                    onClick={() => handleSort(column as keyof Worklink)}
                                >
                                    <div className="flex items-center">
                                        {column.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                        {sortColumn === column && (
                                            sortDirection === 'asc' ? <SortAsc size={16} className="ml-1" /> : <SortDesc size={16} className="ml-1" />
                                        )}
                                    </div>
                                </th>
                            ))}
                            <th className="px-6 py-3 text-left text-xs font-medium text-blue-700 uppercase tracking-wider">Actions</th>
                        </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-blue-100">
                        {paginatedWorklinks.length > 0 ? (
                            paginatedWorklinks.map((link) => (
                                <tr key={link.id} className="hover:bg-blue-50 transition duration-150">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-900">
                                        <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                            {link.worklink}
                                        </a>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 truncate max-w-xs">
                                        {link.url}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                        {formatDate(link.createdAt)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                        {formatDate(link.modifiedAt)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                        {link.owner.substring(0, 8)}...
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => openModal(link)}
                                                disabled={link.owner !== currentUserId}
                                                className={`text-blue-600 hover:text-blue-900 transition duration-150 ${link.owner !== currentUserId ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                title={link.owner !== currentUserId ? "Only owner can edit" : "Edit"}
                                            >
                                                <Edit size={18} />
                                            </button>
                                            <button
                                                onClick={() => openConfirmModal(link)}
                                                disabled={link.owner !== currentUserId}
                                                className={`text-red-600 hover:text-red-900 transition duration-150 ${link.owner !== currentUserId ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                title={link.owner !== currentUserId ? "Only owner can delete" : "Delete"}
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                                    No worklinks found.
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <div className="flex justify-center items-center space-x-2 mt-6">
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="p-2 rounded-full bg-blue-100 text-blue-600 hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition duration-150"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                            <button
                                key={page}
                                onClick={() => handlePageChange(page)}
                                className={`px-4 py-2 rounded-full font-semibold transition duration-150 ${
                                    currentPage === page
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'bg-white text-blue-700 hover:bg-blue-100'
                                }`}
                            >
                                {page}
                            </button>
                        ))}
                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className="p-2 rounded-full bg-blue-100 text-blue-600 hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition duration-150"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                )}
            </main>

            {/* Create/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md transform transition-all duration-300 scale-100 opacity-100">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-blue-800">
                                {editingWorklink ? 'Edit Worklink' : 'Create New Worklink'}
                            </h2>
                            <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <label htmlFor="worklink" className="block text-sm font-medium text-gray-700 mb-2">
                                    Worklink
                                </label>
                                <input
                                    type="text"
                                    id="worklink"
                                    name="worklink"
                                    defaultValue={editingWorklink?.worklink || ''}
                                    className="w-full px-4 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                            </div>
                            <div className="mb-6">
                                <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
                                    Original URL
                                </label>
                                <input
                                    type="url"
                                    id="url"
                                    name="url"
                                    defaultValue={editingWorklink?.url || ''}
                                    className="w-full px-4 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus-ring-blue-500"
                                    required
                                />
                            </div>
                            <div className="flex justify-end space-x-3">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-5 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition duration-150"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-150 shadow-md"
                                >
                                    {editingWorklink ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {isConfirmModalOpen && worklinkToDelete && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-sm transform transition-all duration-300 scale-100 opacity-100">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-red-700">Confirm Deletion</h2>
                            <button onClick={closeConfirmModal} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>
                        <p className="text-gray-700 mb-6">
                            Are you sure you want to delete the worklink "
                            <span className="font-semibold text-blue-800">{worklinkToDelete.worklink}</span>"? This action cannot be undone.
                        </p>
                        <div className="flex justify-end space-x-3">
                            <button
                                type="button"
                                onClick={closeConfirmModal}
                                className="px-5 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition duration-150"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleDelete}
                                className="px-5 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-150 shadow-md"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default App;
