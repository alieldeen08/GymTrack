using Microsoft.AspNetCore.Mvc;
using backend.Services;

namespace backend.Endpoints;

public static class ProgressEndpoints
{
    public static void MapProgressEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/progress")
            .WithTags("Progress");

        // Calculate percentage increase
        group.MapPost("/calculate-increase", CalculateIncrease)
            .WithName("CalculateIncrease")
            .WithSummary("Calculate percentage increase between two values");

        // Calculate weekly progress
        group.MapPost("/calculate-weekly", CalculateWeeklyProgress)
            .WithName("CalculateWeeklyProgress")
            .WithSummary("Calculate weekly progress");

        // Calculate monthly progress
        group.MapPost("/calculate-monthly", CalculateMonthlyProgress)
            .WithName("CalculateMonthlyProgress")
            .WithSummary("Calculate monthly progress");

        // Calculate yearly progress
        group.MapPost("/calculate-yearly", CalculateYearlyProgress)
            .WithName("CalculateYearlyProgress")
            .WithSummary("Calculate yearly progress");
    }

    private static IResult CalculateIncrease([FromBody] IncreaseRequest request)
    {
        var result = ProgressCalculator.CalculateIncrease(request.Last, request.Current);
        return Results.Ok(new { increase = result });
    }

    private static IResult CalculateWeeklyProgress([FromBody] WeeklyProgressRequest request)
    {
        var result = ProgressCalculator.CalculateWeeklyProgress(request.AWP, request.CP);
        return Results.Ok(new { weeklyProgress = result });
    }

    private static IResult CalculateMonthlyProgress([FromBody] MonthlyProgressRequest request)
    {
        var result = ProgressCalculator.CalculateMonthlyProgress(request.AMP, request.WP);
        return Results.Ok(new { monthlyProgress = result });
    }

    private static IResult CalculateYearlyProgress([FromBody] YearlyProgressRequest request)
    {
        var result = ProgressCalculator.CalculateYearlyProgress(request.AYP, request.MP);
        return Results.Ok(new { yearlyProgress = result });
    }
}

// Request DTOs
public record IncreaseRequest(double Last, double Current);
public record WeeklyProgressRequest(double AWP, double CP);
public record MonthlyProgressRequest(double AMP, double WP);
public record YearlyProgressRequest(double AYP, double MP);

