import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Users, 
  BedDouble, 
  Calendar, 
  DollarSign,
  TrendingUp,
  TrendingDown,
  Activity,
  Clock
} from "lucide-react";
import { bookingService } from "@/services/bookingService";
import { roomService } from "@/services/roomService";
import { useToast } from "@/hooks/use-toast";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from "recharts";

interface DashboardStats {
  totalBookings: number;
  activeBookings: number;
  totalRevenue: number;
  occupancyRate: number;
  todayCheckIns: number;
  todayCheckOuts: number;
  availableRooms: number;
  totalRooms: number;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalBookings: 0,
    activeBookings: 0,
    totalRevenue: 0,
    occupancyRate: 0,
    todayCheckIns: 0,
    todayCheckOuts: 0,
    availableRooms: 0,
    totalRooms: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [bookingStatusData, setBookingStatusData] = useState<any[]>([]);
  const [roomTypeData, setRoomTypeData] = useState<any[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      // Load bookings
      const bookings = await bookingService.getAllBookings();
      const rooms = await roomService.getAllRooms();
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      // Calculate stats
      const activeBookings = bookings.filter(b => b.status === 1 || b.status === 2).length;
      const totalRevenue = bookings
        .filter(b => b.status !== 4) // Exclude cancelled
        .reduce((sum, b) => sum + b.totalPrice, 0);
      
      const todayCheckIns = bookings.filter(b => {
        const checkIn = new Date(b.checkIn);
        checkIn.setHours(0, 0, 0, 0);
        return checkIn.getTime() === today.getTime() && b.status === 1;
      }).length;
      
      const todayCheckOuts = bookings.filter(b => {
        const checkOut = new Date(b.checkOut);
        checkOut.setHours(0, 0, 0, 0);
        return checkOut.getTime() === today.getTime() && b.status === 2;
      }).length;
      
      // Calculate occupancy
      const occupiedRooms = bookings.filter(b => {
        const checkIn = new Date(b.checkIn);
        const checkOut = new Date(b.checkOut);
        return b.status === 2 && today >= checkIn && today < checkOut;
      }).length;
      
      const occupancyRate = rooms.length > 0 ? (occupiedRooms / rooms.length) * 100 : 0;
      
      setStats({
        totalBookings: bookings.length,
        activeBookings,
        totalRevenue,
        occupancyRate,
        todayCheckIns,
        todayCheckOuts,
        availableRooms: rooms.length - occupiedRooms,
        totalRooms: rooms.length
      });
      
      // Prepare chart data
      prepareChartData(bookings, rooms);
      
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const prepareChartData = (bookings: any[], rooms: any[]) => {
    // Revenue by month (last 6 months)
    const monthlyRevenue = new Map<string, number>();
    const today = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthKey = date.toLocaleDateString('en-US', { month: 'short' });
      monthlyRevenue.set(monthKey, 0);
    }
    
    bookings.forEach(booking => {
      if (booking.status !== 4) { // Not cancelled
        const bookingDate = new Date(booking.createdAt);
        const monthKey = bookingDate.toLocaleDateString('en-US', { month: 'short' });
        if (monthlyRevenue.has(monthKey)) {
          monthlyRevenue.set(monthKey, (monthlyRevenue.get(monthKey) || 0) + booking.totalPrice);
        }
      }
    });
    
    setRevenueData(Array.from(monthlyRevenue.entries()).map(([month, revenue]) => ({
      month,
      revenue
    })));
    
    // Booking status distribution
    const statusCounts = new Map<string, number>([
      ['Pending', 0],
      ['Confirmed', 0],
      ['Checked In', 0],
      ['Checked Out', 0],
      ['Cancelled', 0]
    ]);
    
    bookings.forEach(booking => {
      const statusNames = ['Pending', 'Confirmed', 'Checked In', 'Checked Out', 'Cancelled'];
      const statusName = statusNames[booking.status] || 'Unknown';
      statusCounts.set(statusName, (statusCounts.get(statusName) || 0) + 1);
    });
    
    setBookingStatusData(Array.from(statusCounts.entries())
      .filter(([_, count]) => count > 0)
      .map(([status, count]) => ({
        name: status,
        value: count
      })));
    
    // Room type distribution
    const roomTypeCounts = new Map<string, number>([
      ['Standard', 0],
      ['Deluxe', 0],
      ['Suite', 0],
      ['Executive', 0],
      ['Presidential', 0]
    ]);
    
    rooms.forEach(room => {
      const typeNames = ['Standard', 'Deluxe', 'Suite', 'Executive', 'Presidential'];
      const typeName = typeNames[room.type] || 'Unknown';
      roomTypeCounts.set(typeName, (roomTypeCounts.get(typeName) || 0) + 1);
    });
    
    setRoomTypeData(Array.from(roomTypeCounts.entries())
      .filter(([_, count]) => count > 0)
      .map(([type, count]) => ({
        name: type,
        value: count
      })));
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="text-center">
          <p className="text-xl text-text-subtle">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
        <p className="text-text-subtle">Welcome to Staylio Admin Panel</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 inline mr-1 text-green-500" />
              +12% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalBookings}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeBookings} active bookings
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.occupancyRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              {stats.availableRooms} of {stats.totalRooms} rooms available
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Activity</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.todayCheckIns + stats.todayCheckOuts}</div>
            <p className="text-xs text-muted-foreground">
              {stats.todayCheckIns} check-ins, {stats.todayCheckOuts} check-outs
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: any) => `$${value.toLocaleString()}`} />
                <Bar dataKey="revenue" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Booking Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Booking Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={bookingStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {bookingStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Room Type Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Room Type Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={roomTypeData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" />
                <Tooltip />
                <Bar dataKey="value" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <div>
                    <p className="text-sm font-medium">New Booking</p>
                    <p className="text-xs text-muted-foreground">Room 201 - John Doe</p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">2 min ago</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <div>
                    <p className="text-sm font-medium">Check-in</p>
                    <p className="text-xs text-muted-foreground">Room 105 - Jane Smith</p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">15 min ago</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  <div>
                    <p className="text-sm font-medium">Check-out</p>
                    <p className="text-xs text-muted-foreground">Room 302 - Mike Johnson</p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">1 hour ago</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  <div>
                    <p className="text-sm font-medium">Cancellation</p>
                    <p className="text-xs text-muted-foreground">Room 210 - Sarah Wilson</p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">2 hours ago</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}