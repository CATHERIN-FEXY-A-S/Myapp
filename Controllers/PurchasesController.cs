using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Myapp.Data;
using Myapp.Models;

namespace Myapp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PurchasesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public PurchasesController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpPost]
        public async Task<ActionResult<Purchase>> Purchase([FromBody] PurchaseRequest request)
        {
            var product = await _context.Products.FirstOrDefaultAsync(p => p.Id == request.ProductId);
            if (product == null)
            {
                return NotFound(new { message = "Product not found" });
            }

            if (product.Quantity < request.Quantity)
            {
                return BadRequest(new { message = "Not enough inventory" });
            }

            product.Quantity -= request.Quantity;
            var purchase = new Purchase
            {
                ProductId = product.Id,
                Quantity = request.Quantity,
                PurchasedAt = DateTime.UtcNow
            };

            _context.Purchases.Add(purchase);
            await _context.SaveChangesAsync();

            return Ok(purchase);
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Purchase>>> History()
        {
            var purchases = await _context.Purchases.Include(p => p.Product)
                .OrderByDescending(p => p.PurchasedAt)
                .ToListAsync();
            return Ok(purchases);
        }
    }
}
