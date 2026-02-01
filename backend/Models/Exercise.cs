namespace backend.Models;

public class Exercise
{
    public int Id { get; set; }
    public string Name { get; set; } = null!;
    public double Weight { get; set; }
    public double LastWeight { get; set; }
    public int Reps { get; set; }
    public DateTime Date { get; set; } = DateTime.Now;
    public double WeeklyProgress { get; set; }
    public double MonthlyProgress { get; set; }
    public double YearlyProgress { get; set; }
    public double LastPercentageIncrease { get; set; }
}