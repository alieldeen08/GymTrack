namespace backend.Services;

public static class ProgressCalculator
{
    public static double CalculateIncrease(double last, double current)
    {
        if (last <= 0) return 0;
        return ((current - last) / last) * 100;
    }

    public static double CalculateWeeklyProgress(double AWP, double CP)
    {
        return AWP + CP;
    }

    public static double CalculateMonthlyProgress(double AMP, double WP)
    {
        return AMP + WP;
    }

    public static double CalculateYearlyProgress(double AYP, double MP)
    {
        return AYP + MP;
    }
}