using System.ComponentModel.DataAnnotations;

namespace Myapp.Models
{
    public class PurchaseRequest
    {
        [Required]
        public int ProductId { get; set; }

        [Range(1, int.MaxValue)]
        public int Quantity { get; set; }
    }
}
