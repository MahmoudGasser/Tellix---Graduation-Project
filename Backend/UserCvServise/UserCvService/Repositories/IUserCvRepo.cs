using CvUserService.Models;

namespace UserCvService.Repositories
{
    public interface IUserCvRepo
    {
        Task<List<UserCv>> GetCvsByUserIdAsync(string id);
        Task<UserCv> GetByIdAsync(int id);

        Task<List<UserCv> >GetAllAsync();
         Task DeleteByIdAsync(int id);
        Task<UserCv> AddUserCvAsync(UserCv userCv);
        Task<UserCv> UpdateUserCvAsync(UserCv userCv);
    }
}
