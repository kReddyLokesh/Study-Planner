using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskApi.Data;
using TaskApi.Models;

namespace TaskApi.Controllers;
[Authorize]
[ApiController]
[Route("api/[controller]")]
public class TasksController : ControllerBase
{
    private readonly TaskDbContext _context;

    public TasksController(TaskDbContext context)
    {
        _context = context;
    }
    [HttpGet("user")]
    public IActionResult GetUserTasks()
    {
        var userIdClaim = User.FindFirst("id")?.Value;
        if (string.IsNullOrEmpty(userIdClaim))
        {
            return Unauthorized(); // Or handle as needed
        }
        int Id = int.Parse(userIdClaim);
        var tasks = _context.Tasks.Where(t => t.UserId == Id).ToList();
        return Ok(tasks);
    }

    [HttpPost]
    public IActionResult AddTask(TaskModel task)
    {
        try
        {
            var userIdClaim = User.FindFirst("id")?.Value;
            if (string.IsNullOrEmpty(userIdClaim))
            {
                return Unauthorized("User ID missing in token.");
            }
            int Id = int.Parse(userIdClaim);
            task.UserId = Id;
            _context.Tasks.Add(task);
            _context.SaveChanges();

            return Ok(task);
        }
        catch (Exception ex)
        {
            Console.WriteLine("🔥 Task Add Error: " + ex.InnerException?.Message ?? ex.Message);
            return StatusCode(500, "Internal Server Error: " + (ex.InnerException?.Message ?? ex.Message));
        }
    }
    [HttpPut("{id}")]
    public IActionResult UpdateTask(int id, TaskModel updated)
    {
        var userIdClaim = User.FindFirst("id")?.Value;
        if (string.IsNullOrEmpty(userIdClaim))
        {
            return Unauthorized(); // Or handle as needed
        }
        int Id = int.Parse(userIdClaim);
        var task = _context.Tasks.FirstOrDefault(t => t.Id == id && t.UserId == Id);
        if (task == null) return NotFound();

        task.Title = updated.Title;
        task.Description = updated.Description;
        task.Date = updated.Date;
        task.Hours = updated.Hours;
        task.IsCompleted = updated.IsCompleted;
        task.ScheduledDay = updated.ScheduledDay;
        task.ScheduledTime = updated.ScheduledTime;
        _context.SaveChanges();

        return Ok(task);
    }

    [HttpDelete("{id}")]
    public IActionResult DeleteTask(int id)
    {
        var userIdClaim = User.FindFirst("id")?.Value;
        if (string.IsNullOrEmpty(userIdClaim))
        {
            return Unauthorized(); // Or handle as needed
        }
        int Id = int.Parse(userIdClaim); // Safe now
        var task = _context.Tasks.FirstOrDefault(t => t.Id == id && t.UserId == Id);
        if (task == null) return NotFound();

        _context.Tasks.Remove(task);
        _context.SaveChanges();
        return Ok("Deleted");
    }
    [Authorize]
    [Authorize]
[HttpPut("{id}/toggle-complete")]
public IActionResult ToggleComplete(int id)
{
    // Get the user ID from JWT claims
    var userIdClaim = User.FindFirst("id")?.Value;

    if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
        return Unauthorized("Invalid or missing user ID.");

    // Find the task belonging to the user
    var task = _context.Tasks.FirstOrDefault(t => t.Id == id && t.UserId == userId);

    if (task == null)
        return NotFound("Task not found.");

    // Toggle isCompleted
    task.IsCompleted = !task.IsCompleted;
    _context.SaveChanges();

    return Ok(new
    {
        message = "Task updated",
        isCompleted = task.IsCompleted
    });
}





    // Add PUT, DELETE as needed...
}
