using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;
using backend.Services;

namespace backend.Endpoints;

public static class ExerciseEndpoints
{
    public static void MapExerciseEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/exercises")
            .WithTags("Exercises");

        // Get all exercises
        group.MapGet("/", GetAllExercises)
            .WithName("GetAllExercises")
            .WithSummary("Get all exercises with all their data");

        // Create a new exercise
        group.MapPost("/", CreateExercise)
            .WithName("CreateExercise")
            .WithSummary("Create a new exercise");

        // Update an exercise
        group.MapPut("/{id}", UpdateExercise)
            .WithName("UpdateExercise")
            .WithSummary("Update an exercise weight and recalculate progress");
    }

    private static async Task<IResult> GetAllExercises(ApplicationDbContext db)
    {
        var exercises = await db.Exercises
            .OrderByDescending(e => e.Date)
            .ToListAsync();

        return Results.Ok(exercises);
    }

    private static async Task<IResult> CreateExercise(ApplicationDbContext db, CreateExerciseRequest request)
    {
        var exercise = new Exercise
        {
            Name = request.Name,
            Weight = request.Weight,
            LastWeight = request.LastWeight,
            Reps = request.Reps,
            Date = DateTime.Now,
            WeeklyProgress = 0,
            MonthlyProgress = 0,
            YearlyProgress = 0
        };

        db.Exercises.Add(exercise);
        await db.SaveChangesAsync();

        return Results.Created($"/api/exercises/{exercise.Id}", exercise);
    }

    private static async Task<IResult> UpdateExercise(ApplicationDbContext db, int id, UpdateExerciseRequest request)
    {
        try
        {
            var exercise = await db.Exercises.FindAsync(id);
            if (exercise == null)
            {
                return Results.NotFound(new { error = $"Exercise with ID {id} not found" });
            }

            // Store the old weight before updating
            var oldWeight = exercise.Weight;
            
            // Move current weight to last weight, set new weight as current
            exercise.LastWeight = oldWeight;
            exercise.Weight = request.NewWeight;
            exercise.Reps = request.Reps;
            exercise.Date = DateTime.Now;

            // Calculate progress increase (from old weight to new weight)
            var progressIncrease = ProgressCalculator.CalculateIncrease(exercise.LastWeight, exercise.Weight);
            
            // Store the last percentage increase (handle case where column might not exist yet)
            try
            {
                exercise.LastPercentageIncrease = progressIncrease;
            }
            catch
            {
                // Column might not exist in database yet - that's okay, we'll continue
            }

            // Update progress metrics
            exercise.WeeklyProgress = ProgressCalculator.CalculateWeeklyProgress(exercise.WeeklyProgress, progressIncrease);
            exercise.MonthlyProgress = ProgressCalculator.CalculateMonthlyProgress(exercise.MonthlyProgress, exercise.WeeklyProgress);
            exercise.YearlyProgress = ProgressCalculator.CalculateYearlyProgress(exercise.YearlyProgress, exercise.MonthlyProgress);

            await db.SaveChangesAsync();

            return Results.Ok(exercise);
        }
        catch (Exception ex)
        {
            return Results.Problem(
                detail: ex.Message,
                statusCode: 500,
                title: "Error updating exercise"
            );
        }
    }
}

// Request DTOs
public record CreateExerciseRequest(string Name, double Weight, double LastWeight, int Reps);
public record UpdateExerciseRequest(double NewWeight, int Reps);

