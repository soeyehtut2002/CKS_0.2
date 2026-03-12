<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class BookingController extends Controller
{
    /**
     * GET /api/bookings
     * List all bookings with search, filter, and pagination
     */
    public function index(Request $request)
    {
        try {
            $query = Booking::query();
            
            // Search functionality
            if ($request->has('search') && $request->search) {
                $query->search($request->search);
            }
            
            // Date filter
            if ($request->has('date') && $request->date) {
                $query->byDate($request->date);
            }
            
            // Order by
            $orderBy = $request->get('orderBy', 'scheduleTime');
            $order = $request->get('order', 'asc');
            $query->ordered($orderBy, $order);
            
            // Pagination
            $perPage = $request->get('perPage', 10);
            $booking = $query->paginate($perPage);
            
            return response()->json([
                'success' => true,
                'data' => $booking->items(),
                'meta' => [
                    'current_page' => $booking->currentPage(),
                    'last_page' => $booking->lastPage(),
                    'per_page' => $booking->perPage(),
                    'total' => $booking->total(),
                    'has_more' => $booking->hasMorePages(),
                ]
            ], 200);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching bookings',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * POST /api/bookings
     * Create a new booking
     */
    public function store(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'clientName'      => 'required|string|max:45',
                'scheduleTime'    => 'required|date|unique:bookings,scheduleTime',
                'serviceType'     => 'required|string|max:250',
                'primaryPhone'    => 'required|string|max:100',
                'secondaryPhone'  => 'nullable|string|max:100',
                'email'           => 'nullable|email|max:45',
                'notes'           => 'nullable|string',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation error',
                    'errors' => $validator->errors()
                ], 422);
            }

            $booking = Booking::create($validator->validated());

            return response()->json([
                'success' => true,
                'message' => 'Booking created successfully',
                'data' => $booking
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error creating booking',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * GET /api/bookings/{id}
     * Show single booking
     */
    public function show($id)
    {
        try {
            $booking = Booking::find($id);

            if (!$booking) {
                return response()->json([
                    'success' => false,
                    'message' => 'Booking not found'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $booking
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching booking',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * PUT /api/bookings/{id}
     * Update booking
     */
    public function update(Request $request, $id)
    {
        try {
            $booking = Booking::find($id);

            if (!$booking) {
                return response()->json([
                    'success' => false,
                    'message' => 'Booking not found'
                ], 404);
            }

            $validator = Validator::make($request->all(), [
                'clientName'      => 'required|string|max:45',
                'scheduleTime'    => [
                    'required',
                    'date',
                    Rule::unique('bookings', 'scheduleTime')->ignore($booking->bookingId, 'bookingId')
                ],
                'serviceType'     => 'required|string|max:250',
                'primaryPhone'    => 'required|string|max:100',
                'secondaryPhone'  => 'nullable|string|max:100',
                'email'           => 'nullable|email|max:45',
                'notes'           => 'nullable|string',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation error',
                    'errors' => $validator->errors()
                ], 422);
            }

            $booking->update($validator->validated());

            return response()->json([
                'success' => true,
                'message' => 'Booking updated successfully',
                'data' => $booking
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error updating booking',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * DELETE /api/bookings/{id}
     * Delete booking
     */
    public function destroy($id)
    {
        try {
            $booking = Booking::find($id);

            if (!$booking) {
                return response()->json([
                    'success' => false,
                    'message' => 'Booking not found'
                ], 404);
            }

            $booking->delete();

            return response()->json([
                'success' => true,
                'message' => 'Booking deleted successfully'
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error deleting booking',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * POST /api/bookings/bulk-update
     * Bulk update for inline editing
     */
    public function bulkUpdate(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'updates' => 'required|array',
                'updates.*.id' => 'required|exists:bookings,bookingId',
                'updates.*.field' => 'required|string',
                'updates.*.value' => 'nullable'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation error',
                    'errors' => $validator->errors()
                ], 422);
            }

            $updatedBookings = [];
            
            foreach ($request->updates as $update) {
                $booking = Booking::find($update['id']);
                
                if ($booking) {
                    // Handle scheduleTime formatting
                    if ($update['field'] === 'scheduleTime') {
                        $update['value'] = str_replace('T', ' ', $update['value']);
                    }
                    
                    $booking->update([$update['field'] => $update['value']]);
                    $updatedBookings[] = $booking;
                }
            }

            return response()->json([
                'success' => true,
                'message' => count($updatedBookings) . ' bookings updated successfully',
                'data' => $updatedBookings
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error updating bookings',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * GET /api/bookings/stats
     * Get booking statistics
     */
    public function getStats()
    {
        try {
            $total = Booking::count();
            $today = Booking::whereDate('scheduleTime', now()->toDateString())->count();
            $upcoming = Booking::where('scheduleTime', '>', now())->count();
            $completed = Booking::where('scheduleTime', '<', now())->count();

            return response()->json([
                'success' => true,
                'data' => [
                    'total' => $total,
                    'today' => $today,
                    'upcoming' => $upcoming,
                    'completed' => $completed,
                    'services' => Booking::select('serviceType')
                        ->selectRaw('COUNT(*) as count')
                        ->groupBy('serviceType')
                        ->orderBy('count', 'desc')
                        ->get()
                ]
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching statistics',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * GET /api/bookings/available-slots
     * Get available time slots for a date
     */
    public function getAvailableSlots(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'date' => 'required|date',
                'duration' => 'nullable|integer|min:30|max:240'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation error',
                    'errors' => $validator->errors()
                ], 422);
            }

            $date = $request->date;
            $duration = $request->duration ?? 60; // Default 60 minutes
            
            // Generate time slots (assuming 9 AM to 6 PM business hours)
            $startTime = strtotime($date . ' 09:00:00');
            $endTime = strtotime($date . ' 18:00:00');
            
            $bookedSlots = Booking::whereDate('scheduleTime', $date)
                ->pluck('scheduleTime')
                ->map(function ($time) {
                    return strtotime($time);
                })
                ->toArray();
            
            $availableSlots = [];
            $currentTime = $startTime;
            
            while ($currentTime <= $endTime - ($duration * 60)) {
                $isAvailable = true;
                
                // Check if this slot overlaps with any booked slot
                foreach ($bookedSlots as $bookedTime) {
                    if (abs($currentTime - $bookedTime) < ($duration * 60)) {
                        $isAvailable = false;
                        break;
                    }
                }
                
                if ($isAvailable) {
                    $availableSlots[] = date('Y-m-d H:i:s', $currentTime);
                }
                
                $currentTime += ($duration * 60); // Move to next slot
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'date' => $date,
                    'duration' => $duration,
                    'available_slots' => $availableSlots,
                    'formatted_slots' => array_map(function ($slot) {
                        return date('g:i A', strtotime($slot));
                    }, $availableSlots)
                ]
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching available slots',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}