using System.Collections.Concurrent;

namespace Myapp.Services
{
    public class DemoUserStore
    {
        private readonly ConcurrentDictionary<string, string> _users = new();

        public DemoUserStore()
        {
            _users.TryAdd("admin", "Password123!");
            _users.TryAdd("clerk", "ClerkPassword1!");
        }

        public bool ValidateCredentials(string username, string password)
        {
            return _users.TryGetValue(username, out var stored) && stored == password;
        }
    }
}
