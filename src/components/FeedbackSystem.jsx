import React, { useState } from 'react';

const FeedbackSystem = () => {
    const [rating, setRating] = useState(0);
    const [feedback, setFeedback] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        // Here you would typically send the feedback to your backend
        console.log({ rating, feedback });
        setSubmitted(true);
    };

    return (
        <div className="max-w-lg mx-auto p-6 bg-white dark:bg-dark-secondary rounded-lg shadow">
            <h3 className="text-xl font-semibold mb-4 dark:text-dark-primary">Product Feedback</h3>
            {submitted ? (
                <div className="text-green-600 dark:text-green-400">
                    Thank you for your feedback!
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-dark-secondary mb-2">
                            Rating
                        </label>
                        <div className="flex space-x-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    className={`text-2xl ${rating >= star
                                            ? 'text-yellow-400'
                                            : 'text-gray-300 dark:text-gray-600'
                                        }`}
                                    onClick={() => setRating(star)}
                                >
                                    ★
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-dark-secondary mb-2">
                            Your Feedback
                        </label>
                        <textarea
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            rows="4"
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-agri-green text-white py-2 px-4 rounded-md hover:bg-agri-dark transition-colors"
                    >
                        Submit Feedback
                    </button>
                </form>
            )}
        </div>
    );
};

export default FeedbackSystem;