namespace LoginApi.Models
{
    public class User
    {
        public int Id { get; set; } // Primary key
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; }
        public DateOnly? DateOfBirth { get; set; }
        public string? Address { get; set; }
        public string Password { get; set; } = string.Empty;
    }
}
