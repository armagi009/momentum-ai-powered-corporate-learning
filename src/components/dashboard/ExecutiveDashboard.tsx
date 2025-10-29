import { motion } from 'framer-motion';
import { DollarSign, TrendingUp, Zap, Users, BarChart } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { useMomentumStore } from '@/hooks/use-momentum-store';
const KpiCard = ({ title, value, icon: Icon, description, format = 'number' }: { title: string, value: string | number, icon: React.ElementType, description: string, format?: 'currency' | 'days' | 'percent' | 'number' }) => {
  const formatValue = (val: number) => {
    switch (format) {
      case 'currency': return `$${val.toLocaleString()}`;
      case 'days': return `${val} days`;
      case 'percent': return `${val}%`;
      default: return val.toLocaleString();
    }
  };
  return (
    <Card className="transition-all duration-300 ease-in-out hover:shadow-lg hover:-translate-y-1">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{formatValue(Number(value))}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
};
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background p-2 shadow-sm">
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col space-y-1">
            <span className="text-[0.70rem] uppercase text-muted-foreground">
              Month
            </span>
            <span className="font-bold text-muted-foreground">{label}</span>
          </div>
          {payload.map((p: any) => (
            <div key={p.name} className="flex flex-col space-y-1">
              <span className="text-[0.70rem] uppercase text-muted-foreground">
                {p.name}
              </span>
              <span className="font-bold" style={{ color: p.color }}>
                {p.value}{p.unit}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};
export function ExecutiveDashboard() {
  const data = useMomentumStore((s) => s.roiData);
  if (!data) {
    // This should ideally not be shown if HomePage handles loading state
    return <div>Loading executive data...</div>;
  }
  const combinedChartData = data.charts.velocity.map(v => ({
    ...v,
    rate: data.charts.errorRate.find(e => e.month === v.month)?.rate
  }));
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <BarChart className="h-8 w-8 text-primary" />
          Executive ROI Spotlight
        </h2>
        <p className="text-muted-foreground">
          Correlating learning investment with key business outcomes.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard title="Learning Spend (YTD)" value={data.kpis.learningSpend} icon={DollarSign} description="Total investment in L&D" format="currency" />
        <KpiCard title="Competency Lift" value={data.kpis.competencyLift} icon={TrendingUp} description="Avg. skill improvement post-learning" format="percent" />
        <KpiCard title="Time to Competency" value={data.kpis.timeToCompetencyDays} icon={Zap} description="For new hires and promotions" format="days" />
        <KpiCard title="Employee Engagement" value={data.kpis.engagementRate} icon={Users} description="With learning modules" format="percent" />
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <Card className="transition-all duration-300 ease-in-out hover:shadow-lg">
          <CardHeader>
            <CardTitle>Project Velocity vs. Error Rate</CardTitle>
            <CardDescription>Monthly trend analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={combinedChartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorVelocity" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} dy={10} />
                <YAxis yAxisId="left" tickLine={false} axisLine={false} />
                <YAxis yAxisId="right" orientation="right" tickLine={false} axisLine={false} unit="%" />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Area yAxisId="left" type="monotone" dataKey="velocity" name="Velocity" stroke="hsl(var(--primary))" fill="url(#colorVelocity)" />
                <Area yAxisId="right" type="monotone" dataKey="rate" name="Error Rate" stroke="hsl(var(--destructive))" fill="transparent" unit="%" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="transition-all duration-300 ease-in-out hover:shadow-lg">
          <CardHeader>
            <CardTitle>Learning Engagement Rate</CardTitle>
            <CardDescription>Percentage of employees engaging with content</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={data.charts.engagement} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                 <defs>
                  <linearGradient id="colorEngagement" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} dy={10} />
                <YAxis tickLine={false} axisLine={false} unit="%" />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Area type="monotone" dataKey="rate" name="Engagement" stroke="hsl(var(--chart-2))" fill="url(#colorEngagement)" unit="%" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}