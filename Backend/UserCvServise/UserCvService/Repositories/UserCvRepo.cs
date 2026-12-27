using CvUserService.Models;
using Microsoft.EntityFrameworkCore;
using UserCvService.Data;

namespace UserCvService.Repositories
{
    public class UserCvRepo : IUserCvRepo
    {
        private readonly AppDbContext context;
        public UserCvRepo(AppDbContext _context)
        {
            context = _context;
        }
        public async Task<UserCv> AddUserCvAsync(UserCv userCv)
        {
         await context.userCvs.AddAsync(userCv);
          await context.SaveChangesAsync();
            return userCv;
        }

        public async Task DeleteByIdAsync(int id)
        {
            var cv = await context.userCvs.FirstOrDefaultAsync(c => c.Id == id);
            if ( cv != null)
            {
                context.userCvs.Remove(cv);
                await context.SaveChangesAsync();

                
            }
        }

        public async Task<List<UserCv>> GetAllAsync()
        {
            var cvs = await context.userCvs.ToListAsync();
            return cvs;
        }

        public async Task<List<UserCv>> GetCvsByUserIdAsync(string id)
        {
            var cvs = await context.userCvs.Where(c => c.UserId == id).ToListAsync();
            return cvs;
        }
        public async Task<UserCv> GetByIdAsync(int id)
        {
            var cv = await  context.userCvs.FirstOrDefaultAsync(c=>c.Id==id);
            return cv;

        }

        public async Task<UserCv> UpdateUserCvAsync(UserCv userCv)
        {
            
            context.userCvs.Update(userCv);
            await context.SaveChangesAsync();  
            
            return userCv;
        }
    }
}
