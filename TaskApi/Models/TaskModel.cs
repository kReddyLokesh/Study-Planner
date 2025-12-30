namespace TaskApi.Models;

public class TaskModel
{
    public int Id { get; set; }
    public int UserId { get; set; }  // Foreign key to the user
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public int Hours { get; set; }
    public bool IsCompleted { get; set; }
    public string? ScheduledDay { get; set; }     // e.g., "Monday"
    public string? ScheduledTime { get; set; }    // e.g., "10:00"

}
