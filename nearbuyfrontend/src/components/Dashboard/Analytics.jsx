import React from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const Analytics = ({ posts, requests }) => {
  // Process posts data for the rating trend
  const postRatingData = posts.map((post) => ({
    date: new Date(post.createdAt).toLocaleDateString(),
    rating: post.rating,
    posts: 1,
  }));

  // Aggregate posts by date and calculate average rating
  const aggregatedPostData = Object.values(
    postRatingData.reduce((acc, curr) => {
      if (!acc[curr.date]) {
        acc[curr.date] = {
          date: curr.date,
          rating: curr.rating,
          posts: curr.posts,
        };
      } else {
        acc[curr.date].posts += curr.posts;
        acc[curr.date].rating = (acc[curr.date].rating + curr.rating) / 2;
      }
      return acc;
    }, {})
  );

  // Process requests data
  const requestData = requests.reduce((acc, request) => {
    const customerEmail = request.request?.customer?.email || "Unknown";
    if (!acc[customerEmail]) {
      acc[customerEmail] = { customer: customerEmail, count: 1 };
    } else {
      acc[customerEmail].count += 1;
    }
    return acc;
  }, {});

  const customerRequestData = Object.values(requestData);

  return (
    // <div className="space-y-6">
    //   <div className="bg-white rounded-lg shadow-lg p-6">
    //     <div className="mb-4">
    //       <h2 className="text-xl font-bold text-gray-800">
    //         Post Rating Trends
    //       </h2>
    //       <p className="text-sm text-gray-600">
    //         Analysis of post ratings and frequency over time
    //       </p>
    //     </div>
    //     <div className="h-80 w-full">
    //       <ResponsiveContainer width="100%" height="100%">
    //         <LineChart data={aggregatedPostData}>
    //           <CartesianGrid strokeDasharray="3 3" className="opacity-50" />
    //           <XAxis dataKey="date" tick={{ fill: "#4B5563" }} />
    //           <YAxis yAxisId="left" tick={{ fill: "#4B5563" }} />
    //           <YAxis
    //             yAxisId="right"
    //             orientation="right"
    //             tick={{ fill: "#4B5563" }}
    //           />
    //           <Tooltip
    //             contentStyle={{
    //               backgroundColor: "#ffffff",
    //               border: "1px solid #e5e7eb",
    //               borderRadius: "0.375rem",
    //             }}
    //           />
    //           <Legend />
    //           <Line
    //             yAxisId="left"
    //             type="monotone"
    //             dataKey="rating"
    //             stroke="#8B5CF6"
    //             strokeWidth={2}
    //             dot={{ fill: "#8B5CF6" }}
    //             name="Average Rating"
    //           />
    //           <Line
    //             yAxisId="right"
    //             type="monotone"
    //             dataKey="posts"
    //             stroke="#10B981"
    //             strokeWidth={2}
    //             dot={{ fill: "#10B981" }}
    //             name="Number of Posts"
    //           />
    //         </LineChart>
    //       </ResponsiveContainer>
    //     </div>
    //   </div>

    //   <div className="bg-white rounded-lg shadow-lg p-6">
    //     <div className="mb-4">
    //       <h2 className="text-xl font-bold text-gray-800">
    //         Customer Request Distribution
    //       </h2>
    //       <p className="text-sm text-gray-600">
    //         Number of requests per customer
    //       </p>
    //     </div>
    //     <div className="h-80 w-full">
    //       <ResponsiveContainer width="100%" height="100%">
    //         <BarChart data={customerRequestData}>
    //           <CartesianGrid strokeDasharray="3 3" className="opacity-50" />
    //           <XAxis
    //             dataKey="customer"
    //             tick={{ fill: "#4B5563" }}
    //             angle={-45}
    //             textAnchor="end"
    //             height={60}
    //           />
    //           <YAxis tick={{ fill: "#4B5563" }} />
    //           <Tooltip
    //             contentStyle={{
    //               backgroundColor: "#ffffff",
    //               border: "1px solid #e5e7eb",
    //               borderRadius: "0.375rem",
    //             }}
    //           />
    //           <Legend />
    //           <Bar
    //             dataKey="count"
    //             fill="#6366F1"
    //             name="Number of Requests"
    //             radius={[4, 4, 0, 0]}
    //           />
    //         </BarChart>
    //       </ResponsiveContainer>
    //     </div>
    //   </div>
    // </div>
    <>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h2 className="text-2xl font-semibold text-gray-800">Analytics</h2>
      </div>
      <div className="space-y-6">
        <div className="bg-white rounded-2xl shadow-lg p-4 md:p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Post Rating Trends
            </h2>
            <p className="text-sm text-gray-600">
              Analysis of post ratings and frequency over time
            </p>
          </div>
          <div className="h-[300px] md:h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={aggregatedPostData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "#6B7280", fontSize: 12 }}
                  tickMargin={10}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fill: "#6B7280", fontSize: 12 }}
                  tickMargin={10}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fill: "#6B7280", fontSize: 12 }}
                  tickMargin={10}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    border: "none",
                    borderRadius: "0.75rem",
                    boxShadow:
                      "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                    padding: "12px",
                  }}
                />
                <Legend
                  verticalAlign="top"
                  height={36}
                  iconType="circle"
                  iconSize={8}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="rating"
                  stroke="#14B8A6"
                  strokeWidth={2}
                  dot={{ fill: "#14B8A6", strokeWidth: 2 }}
                  name="Average Rating"
                  activeDot={{ r: 6 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="posts"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  dot={{ fill: "#8B5CF6", strokeWidth: 2 }}
                  name="Number of Posts"
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-4 md:p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Customer Request Distribution
            </h2>
            <p className="text-sm text-gray-600">
              Number of requests per customer
            </p>
          </div>
          <div className="h-[300px] md:h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={customerRequestData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis
                  dataKey="customer"
                  tick={{ fill: "#6B7280", fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  interval={0}
                  tickMargin={5}
                />
                <YAxis
                  tick={{ fill: "#6B7280", fontSize: 12 }}
                  tickMargin={10}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    border: "none",
                    borderRadius: "0.75rem",
                    boxShadow:
                      "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                    padding: "12px",
                  }}
                />
                <Legend
                  verticalAlign="top"
                  height={36}
                  iconType="circle"
                  iconSize={8}
                />
                <Bar
                  dataKey="count"
                  fill="#14B8A6"
                  name="Number of Requests"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </>
  );
};

export default Analytics;
