using Myapp.Models;

namespace Myapp.Data
{
    public static class SampleDataSeeder
    {
        public static void Seed(ApplicationDbContext context)
        {
            if (!context.Products.Any())
            {
                context.Products.AddRange(new List<Product>
                {
                    new() { Name = "Notebook", Quantity = 50, Price = 4.99m },
                    new() { Name = "Pen", Quantity = 200, Price = 1.25m },
                    new() { Name = "Backpack", Quantity = 25, Price = 29.99m }
                });
                context.SaveChanges();
            }
        }
    }
}
