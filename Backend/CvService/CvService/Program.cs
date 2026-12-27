using Gp.Data;
using Gp.Repositories;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// --- CORS setup for React frontend ---
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policyBuilder =>
    {
        policyBuilder
            .AllowAnyOrigin()    // Allow requests from any origin (localhost:3000)
            .AllowAnyHeader()    // Allow all HTTP headers
            .AllowAnyMethod();   // Allow GET, POST, PUT, DELETE
    });
});

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection"))
);

// --- Repositories ---
builder.Services.AddScoped<ICvTemplateRepository, CvTemplateRepository>();


var app = builder.Build();
app.UseStaticFiles(); 

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// --- Apply CORS policy ---
app.UseCors();

app.UseAuthorization();

app.MapControllers();

app.Run();
