// // components/FlightFilters.tsx

// export default function FlightFilters({ filters, setFilters }) {
//   return (
//     <div className="w-72 bg-white p-4 rounded-xl shadow">

//       {/* Stops */}
//       <h4 className="font-semibold mb-2">Stops</h4>
//       <label>
//         <input
//           type="checkbox"
//           checked={filters.nonStop}
//           onChange={(e) =>
//             setFilters((prev) => ({ ...prev, nonStop: e.target.checked }))
//           }
//         />
//         Non Stop
//       </label>

//       <label>
//         <input
//           type="checkbox"
//           checked={filters.oneStop}
//           onChange={(e) =>
//             setFilters((prev) => ({ ...prev, oneStop: e.target.checked }))
//           }
//         />
//         1 Stop
//       </label>

//       {/* Price */}
//       <h4 className="mt-4 font-semibold">Price</h4>
//       <input
//         type="range"
//         min={0}
//         max={100000}
//         value={filters.priceMax}
//         onChange={(e) =>
//           setFilters((prev) => ({
//             ...prev,
//             priceMax: Number(e.target.value),
//           }))
//         }
//       />

//       {/* Airlines */}
//       <h4 className="mt-4 font-semibold">Airlines</h4>
//       {["IndiGo", "AI Express", "SpiceJet"].map((airline) => (
//         <label key={airline}>
//           <input
//             type="checkbox"
//             onChange={(e) => {
//               setFilters((prev) => ({
//                 ...prev,
//                 airlines: e.target.checked
//                   ? [...prev.airlines, airline]
//                   : prev.airlines.filter((a) => a !== airline),
//               }));
//             }}
//           />
//           {airline}
//         </label>
//       ))}
//     </div>
//   );
// }