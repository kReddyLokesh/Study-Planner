using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.Tokens;
using System.Security.Claims;
using System.Text;
using System.IdentityModel.Tokens.Jwt;
using LoginApi.Data;
using LoginApi.Models;
public class ChangePasswordDto
{
    public string Email { get; set; } = string.Empty;
    public string CurrentPassword { get; set; } = string.Empty;
    public string NewPassword { get; set; } = string.Empty;
}
public class UpdateUserInfoDto
{
    public string Email { get; set; } = string.Empty; // Find user by current email
    public string? NewName { get; set; }
    public string? NewPhoneNumber { get; set; }
    public DateOnly? NewDateOfBirth { get; set; }
    public string? NewAddress { get; set; }
    public string? NewEmail { get; set; } // if they want to update their email
}
public class ForgotPasswordDto
{
    public string Email { get; set; } = string.Empty;
    public string NewPassword { get; set; } = string.Empty;
}

namespace LoginApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _config;

        public AuthController(AppDbContext context, IConfiguration config)
        {
            _context = context;
            _config = config;
        }

        // ✅ Register
        [HttpPost("register")]
        public IActionResult Register(User user)
        {
            if (_context.Users.Any(u => u.Email == user.Email))
                return BadRequest("User already exists");

            _context.Users.Add(user);
            _context.SaveChanges();
            return Ok("User registered");
        }

        // ✅ Login - Issue JWT Token
        [HttpPost("login")]
public IActionResult Login([FromBody] User user)
{
    if (_context.Users == null)
        return StatusCode(500, "User store is not available");

    var dbUser = _context.Users.FirstOrDefault(u => u.Email == user.Email);

    if (dbUser == null)
        return Unauthorized("User not found");

    if (dbUser.Password != user.Password)
        return Unauthorized("Incorrect password");

    try
        {
            var token = GenerateJwtToken(dbUser);
            return Ok(new { token });
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Token generation failed: " + ex.Message);
        }

}



        // ✅ Change password (secured)
        [Authorize]
        [HttpPut("change-password")]
        public IActionResult ChangePassword(ChangePasswordDto request)
        {
            var email = User.FindFirst(ClaimTypes.Email)?.Value;
            var user = _context.Users.FirstOrDefault(u => u.Email == email);
            if (user == null || user.Password != request.CurrentPassword)
                return Unauthorized("Current password is incorrect.");

            user.Password = request.NewPassword;
            _context.SaveChanges();
            return Ok("Password changed successfully.");
        }

        // ✅ Update user info (secured)
        [Authorize]
        [HttpPut("update-user")]
        public IActionResult UpdateUser(UpdateUserInfoDto request)
        {
            var email = User.FindFirst(ClaimTypes.Email)?.Value;
            var user = _context.Users.FirstOrDefault(u => u.Email == email);
            if (user == null) return NotFound("User not found");

            if (!string.IsNullOrEmpty(request.NewName))
                user.Name = request.NewName;
            if (!string.IsNullOrEmpty(request.NewPhoneNumber))
                user.PhoneNumber = request.NewPhoneNumber;
            if (request.NewDateOfBirth.HasValue)
                user.DateOfBirth = request.NewDateOfBirth.Value;
            if (!string.IsNullOrEmpty(request.NewAddress))
                user.Address = request.NewAddress;
            if (!string.IsNullOrEmpty(request.NewEmail))
            {
                bool exists = _context.Users.Any(u => u.Email == request.NewEmail && u.Id != user.Id);
                if (exists) return BadRequest("Email already in use");
                user.Email = request.NewEmail;
            }

            _context.SaveChanges();
            return Ok("User info updated");
        }

        // ✅ Forgot password (public)
        [HttpPut("forgot-password")]
        public IActionResult ForgotPassword(ForgotPasswordDto request)
        {
            var user = _context.Users.FirstOrDefault(u => u.Email == request.Email);
            if (user == null)
                return NotFound("User not found");

            user.Password = request.NewPassword;
            _context.SaveChanges();
            return Ok("Password reset successful.");
        }

        // ✅ Generate JWT token method
        private string GenerateJwtToken(User user)
        {
            var claims = new[]
            {
                new Claim(ClaimTypes.Email, user.Email),
                new Claim("id", user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.Name)
            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"] ?? "default_key"));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"], // ✅ This sets the `iss` field
                audience: _config["Jwt:Issuer"],
                claims: claims,
                expires: DateTime.UtcNow.AddHours(1),
                signingCredentials: creds);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
