using Microsoft.AspNetCore.Identity;

namespace TestAuthentication.Models
{
    public class User : IdentityUser
    {
        public string FullName { get; set; }
    }

}
